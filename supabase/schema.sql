-- Sarmad Original Products — run this in the Supabase SQL Editor
-- After running:
-- 1. Create an Auth user (Email/Password) for the admin dashboard.
-- 2. Insert that user into admin_users:
--    insert into public.admin_users (user_id) values ('<auth-user-uuid>');
-- 3. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
--    (or NEXT_PUBLIC_SUPABASE_ANON_KEY) in .env.local.

create extension if not exists pgcrypto;

create schema if not exists private;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.categories (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.categories (id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text not null default '',
  price numeric(12, 2) not null check (price >= 0),
  compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= 0),
  weight_or_volume text not null default '',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  image_url text not null default '',
  benefits text[] not null default '{}',
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_is_featured_idx on public.products (is_featured);
create index if not exists products_slug_idx on public.products (slug);

create table if not exists public.orders (
  id bigint generated always as identity primary key,
  order_number text not null unique,
  customer_name text not null,
  phone text not null,
  whatsapp_phone text,
  city text not null,
  address text not null,
  notes text,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  delivery_fee numeric(12, 2) not null check (delivery_fee >= 0),
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  payment_method text not null default 'COD',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_payment_method_check check (payment_method = 'COD'),
  constraint orders_status_check check (
    status in ('pending', 'confirmed', 'dispatched', 'delivered', 'cancelled')
  ),
  constraint orders_phone_check check (phone ~ '^03[0-9]{9}$')
);

create index if not exists orders_phone_idx on public.orders (phone);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  product_id bigint references public.products (id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0)
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_items_product_id_idx on public.order_items (product_id);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create sequence if not exists public.order_number_seq start with 1001 increment by 1;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row
execute procedure public.set_updated_at();

-- Guest COD checkout: validates stock, snapshots prices, decrements inventory.
create or replace function public.place_cod_order(
  p_customer_name text,
  p_phone text,
  p_whatsapp_phone text,
  p_city text,
  p_address text,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id bigint;
  v_order_number text;
  v_subtotal numeric(12, 2) := 0;
  v_delivery_fee numeric(12, 2);
  v_item jsonb;
  v_product_id bigint;
  v_qty integer;
  v_name text;
  v_price numeric(12, 2);
  v_stock integer;
  v_phone text;
  v_whatsapp text;
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 2 then
    raise exception 'Please enter your full name.';
  end if;

  v_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  if v_phone !~ '^03[0-9]{9}$' then
    raise exception 'Enter a valid Pakistani mobile number (03XXXXXXXXX).';
  end if;

  v_whatsapp := nullif(regexp_replace(coalesce(p_whatsapp_phone, ''), '[^0-9]', '', 'g'), '');
  if v_whatsapp is not null and v_whatsapp !~ '^03[0-9]{9}$' then
    raise exception 'Enter a valid WhatsApp number (03XXXXXXXXX).';
  end if;

  if p_city is null or length(trim(p_city)) < 2 then
    raise exception 'Please select or enter your city.';
  end if;

  if p_address is null or length(trim(p_address)) < 8 then
    raise exception 'Please enter a complete delivery address.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty.';
  end if;

  if jsonb_array_length(p_items) > 30 then
    raise exception 'Too many items in this order.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item ->> 'product_id')::bigint;
    v_qty := (v_item ->> 'quantity')::integer;

    if v_product_id is null or v_qty is null or v_qty < 1 or v_qty > 50 then
      raise exception 'Invalid cart item.';
    end if;

    select p.name, p.price, p.stock_quantity
      into v_name, v_price, v_stock
    from public.products p
    where p.id = v_product_id
    for update;

    if not found then
      raise exception 'A product in your cart is no longer available.';
    end if;

    if v_stock < v_qty then
      raise exception '% is out of stock (only % left).', v_name, v_stock;
    end if;

    v_subtotal := v_subtotal + (v_price * v_qty);
  end loop;

  v_delivery_fee := case when v_subtotal >= 3500 then 0 else 250 end;
  v_order_number := 'SRM-' || nextval('public.order_number_seq')::text;

  insert into public.orders (
    order_number,
    customer_name,
    phone,
    whatsapp_phone,
    city,
    address,
    notes,
    subtotal,
    delivery_fee,
    total_amount,
    payment_method,
    status
  )
  values (
    v_order_number,
    trim(p_customer_name),
    v_phone,
    v_whatsapp,
    trim(p_city),
    trim(p_address),
    nullif(trim(coalesce(p_notes, '')), ''),
    v_subtotal,
    v_delivery_fee,
    v_subtotal + v_delivery_fee,
    'COD',
    'pending'
  )
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item ->> 'product_id')::bigint;
    v_qty := (v_item ->> 'quantity')::integer;

    update public.products
    set stock_quantity = stock_quantity - v_qty
    where id = v_product_id
    returning name, price into v_name, v_price;

    insert into public.order_items (order_id, product_id, product_name, quantity, unit_price)
    values (v_order_id, v_product_id, v_name, v_qty, v_price);
  end loop;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'delivery_fee', v_delivery_fee,
    'total_amount', v_subtotal + v_delivery_fee,
    'status', 'pending',
    'payment_method', 'COD',
    'customer_name', trim(p_customer_name),
    'phone', v_phone,
    'city', trim(p_city),
    'address', trim(p_address)
  );
end;
$$;

revoke all on function public.place_cod_order(text, text, text, text, text, text, jsonb) from public;
grant execute on function public.place_cod_order(text, text, text, text, text, text, jsonb) to anon, authenticated;

create or replace function public.track_cod_order(
  p_order_number text,
  p_phone text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_phone text;
  v_order public.orders%rowtype;
  v_items jsonb;
begin
  v_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');

  select *
    into v_order
  from public.orders
  where order_number = upper(trim(p_order_number))
    and phone = v_phone;

  if not found then
    return jsonb_build_object('found', false);
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'product_name', oi.product_name,
        'quantity', oi.quantity,
        'unit_price', oi.unit_price
      )
      order by oi.id
    ),
    '[]'::jsonb
  )
  into v_items
  from public.order_items oi
  where oi.order_id = v_order.id;

  return jsonb_build_object(
    'found', true,
    'order_number', v_order.order_number,
    'status', v_order.status,
    'customer_name', v_order.customer_name,
    'city', v_order.city,
    'subtotal', v_order.subtotal,
    'delivery_fee', v_order.delivery_fee,
    'total_amount', v_order.total_amount,
    'payment_method', v_order.payment_method,
    'created_at', v_order.created_at,
    'items', v_items
  );
end;
$$;

revoke all on function public.track_cod_order(text, text) from public;
grant execute on function public.track_cod_order(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.admin_users enable row level security;

alter table public.categories force row level security;
alter table public.products force row level security;
alter table public.orders force row level security;
alter table public.order_items force row level security;
alter table public.admin_users force row level security;

drop policy if exists categories_public_read on public.categories;
create policy categories_public_read
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists categories_admin_write on public.categories;
create policy categories_admin_write
  on public.categories
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists products_public_read on public.products;
create policy products_public_read
  on public.products
  for select
  to anon, authenticated
  using (true);

drop policy if exists products_admin_write on public.products;
create policy products_admin_write
  on public.products
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists orders_admin_select on public.orders;
create policy orders_admin_select
  on public.orders
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update
  on public.orders
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists order_items_admin_select on public.order_items;
create policy order_items_admin_select
  on public.order_items
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists admin_users_self_select on public.admin_users;
create policy admin_users_self_select
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Privileges (tables in public are not always exposed automatically)
-- ---------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on table public.categories to anon, authenticated;
grant select, insert, update, delete on table public.categories to authenticated;

grant select on table public.products to anon, authenticated;
grant select, insert, update, delete on table public.products to authenticated;

grant select, update on table public.orders to authenticated;
grant select on table public.order_items to authenticated;
grant select on table public.admin_users to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: public product images
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists product_images_public_read on storage.objects;
create policy product_images_public_read
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists product_images_admin_insert on storage.objects;
create policy product_images_admin_insert
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images' and (select private.is_admin()));

drop policy if exists product_images_admin_update on storage.objects;
create policy product_images_admin_update
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()))
  with check (bucket_id = 'product-images' and (select private.is_admin()));

drop policy if exists product_images_admin_delete on storage.objects;
create policy product_images_admin_delete
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Seed data
-- ---------------------------------------------------------------------------

insert into public.categories (name, slug)
values
  ('Honey', 'honey'),
  ('Desi Ghee', 'desi-ghee'),
  ('Dry Fruits', 'dry-fruits'),
  ('Natural Fragrances', 'natural-fragrances')
on conflict (slug) do nothing;

insert into public.products (
  category_id, name, slug, description, price, compare_at_price,
  weight_or_volume, stock_quantity, image_url, benefits, is_featured
)
select c.id, v.name, v.slug, v.description, v.price, v.compare_at_price,
       v.weight_or_volume, v.stock_quantity, v.image_url, v.benefits, v.is_featured
from (
  values
    (
      'honey',
      'Pure Sidr Honey',
      'pure-sidr-honey-500g',
      'Slow-harvested Sidr honey with a deep floral taste. Unheated and unfiltered so the enzymes, minerals, and natural aroma stay intact — a daily spoon for energy, immunity, and a cleaner sweetener than refined sugar.',
      2499.00, 2999.00, '500g', 48,
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1200&q=80',
      array['Boosts natural energy','Supports immunity','Soothes throat and digestion','100% unheated & unfiltered'],
      true
    ),
    (
      'honey',
      'Pure Sidr Honey',
      'pure-sidr-honey-1kg',
      'Family jar of our signature Sidr honey. Same raw, lab-trusted quality in a 1kg pack — ideal for daily use with warm water, desserts, and traditional recipes.',
      4599.00, 5299.00, '1kg', 32,
      'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=1200&q=80',
      array['Daily family wellness','Rich in antioxidants','Natural cough relief','No sugar syrups or additives'],
      true
    ),
    (
      'honey',
      'Wild Acacia Honey',
      'wild-acacia-honey-500g',
      'Light, delicate Acacia honey with a clean finish. Perfect in Kashmiri chai, over fruit, or as a gentle sweetener for children''s breakfasts.',
      1899.00, 2299.00, '500g', 40,
      'https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=1200&q=80',
      array['Gentle on digestion','Natural energy boost','Pairs beautifully with tea','Pure & lab-tested'],
      false
    ),
    (
      'desi-ghee',
      'Pure Desi Ghee',
      'pure-desi-ghee-500g',
      'Traditionally bilona-style desi ghee made from pure milk. Aromatic, grainy texture, and rich in healthy fats for cooking, parathas, and strengthening immunity the desi way.',
      2199.00, 2599.00, '500g', 36,
      'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=1200&q=80',
      array['Supports joint & bone health','Clean cooking fat','Aids digestion','No vanaspati or palmolein'],
      true
    ),
    (
      'desi-ghee',
      'Pure Desi Ghee',
      'pure-desi-ghee-1kg',
      'Kitchen staple 1kg tin of Sarmad Original desi ghee. High smoke point, authentic aroma, and the richness your daal, halwa, and nihari deserve.',
      3999.00, 4599.00, '1kg', 28,
      'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=1200&q=80',
      array['Family pack value','Strengthens immunity','Better than refined oils','Pure milk fat only'],
      true
    ),
    (
      'dry-fruits',
      'Premium Mixed Dry Fruits',
      'premium-mixed-dry-fruits-500g',
      'A festive mix of almonds, cashews, pistachios, and walnuts. Hand-sorted, unsalted, and packed fresh for gifting or a daily handful of natural nutrition.',
      2799.00, 3299.00, '500g', 44,
      'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=1200&q=80',
      array['Heart-healthy fats','Brain & stamina support','Protein-rich snack','No added salt or sugar'],
      true
    ),
    (
      'dry-fruits',
      'Premium Mixed Dry Fruits',
      'premium-mixed-dry-fruits-1kg',
      'Full kilogram of our premium mixed nuts — perfect for Ramadan, weddings, and office jars. Same roasted-free, additive-free quality.',
      5199.00, 5999.00, '1kg', 22,
      'https://images.unsplash.com/photo-1606923829573-97e43bd8f3a7?auto=format&fit=crop&w=1200&q=80',
      array['Entertaining & gifting','Sustained energy','Rich in minerals','Naturally filling'],
      false
    ),
    (
      'dry-fruits',
      'Mamra Almonds',
      'mamra-almonds-250g',
      'Premium Mamra almonds with a naturally sweet bite. A traditional superfood for stamina, skin glow, and winter wellness — soak overnight and enjoy.',
      2499.00, 2899.00, '250g', 30,
      'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=1200&q=80',
      array['Supports brain health','Improves skin glow','Natural protein','Winter stamina food'],
      false
    ),
    (
      'natural-fragrances',
      'Royal Oud Attar',
      'royal-oud-attar-12ml',
      'Alcohol-free Royal Oud attar in a 12ml roll-on. Deep, woody, and long-lasting — a signature scent for evenings, gatherings, and gifting.',
      3499.00, 3999.00, '12ml', 26,
      'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=80',
      array['Alcohol-free formula','Long-lasting scent','Premium gifting','Skin-friendly roll-on'],
      true
    ),
    (
      'natural-fragrances',
      'Sandalwood Attar',
      'sandalwood-attar-12ml',
      'Creamy sandalwood attar distilled the traditional way. Calming, warm, and suitable for daily wear and prayer.',
      2299.00, 2699.00, '12ml', 34,
      'https://images.unsplash.com/photo-1594035910387-fea477942834?auto=format&fit=crop&w=1200&q=80',
      array['Calming aroma','Alcohol-free','Everyday wear','Natural oils only'],
      false
    ),
    (
      'natural-fragrances',
      'Rose Attar',
      'rose-attar-6ml',
      'A concentrated rose attar with a fresh floral heart. Light on the skin, beautiful in summer, and a classic Pakistani gift.',
      1599.00, 1899.00, '6ml', 38,
      'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1200&q=80',
      array['Uplifting floral notes','Alcohol-free','Travel-friendly 6ml','Natural beauty ritual'],
      false
    )
) as v(
  category_slug, name, slug, description, price, compare_at_price,
  weight_or_volume, stock_quantity, image_url, benefits, is_featured
)
join public.categories c on c.slug = v.category_slug
on conflict (slug) do nothing;
