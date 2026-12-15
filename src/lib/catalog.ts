import { cacheLife } from "next/cache";
import type { Category, Product } from "@/lib/database.types";
import { createPublicClient } from "@/lib/supabase/public";

export type ProductWithCategory = Product & {
  categories: Pick<Category, "id" | "name" | "slug"> | null;
};

function parseProduct(row: Product): Product {
  return {
    ...row,
    price: Number(row.price),
    compare_at_price:
      row.compare_at_price === null ? null : Number(row.compare_at_price),
  };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("id");
  if (error || !data) return [];
  return data;
}

export async function getProducts(): Promise<ProductWithCategory[]> {
  "use cache";
  cacheLife("minutes");
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(id, name, slug)")
    .order("is_featured", { ascending: false })
    .order("id");
  if (error || !data) return [];
  return data.map((row) => {
    const item = row as unknown as ProductWithCategory;
    return { ...parseProduct(item), categories: item.categories };
  });
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductWithCategory | null> {
  "use cache";
  cacheLife("minutes");
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(id, name, slug)")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return null;
  const item = data as unknown as ProductWithCategory;
  return { ...parseProduct(item), categories: item.categories };
}

export async function getRelatedSizes(product: Product): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("category_id", product.category_id)
    .eq("name", product.name)
    .order("price");
  if (error || !data) return [product];
  return data.map(parseProduct);
}
