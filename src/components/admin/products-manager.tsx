"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { Category, Product } from "@/lib/database.types";
import { formatPkr } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type FormState = {
  id?: number;
  category_id: number | "";
  name: string;
  slug: string;
  description: string;
  price: string;
  compare_at_price: string;
  weight_or_volume: string;
  stock_quantity: string;
  image_url: string;
  benefits: string;
  is_featured: boolean;
};

const emptyForm: FormState = {
  category_id: "",
  name: "",
  slug: "",
  description: "",
  price: "",
  compare_at_price: "",
  weight_or_volume: "",
  stock_quantity: "0",
  image_url: "",
  benefits: "",
  is_featured: false,
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const [{ data: productRows, error: pErr }, { data: categoryRows, error: cErr }] =
      await Promise.all([
        supabase.from("products").select("*").order("id"),
        supabase.from("categories").select("*").order("id"),
      ]);
    if (pErr) toast.error(pErr.message);
    if (cErr) toast.error(cErr.message);
    setProducts(productRows ?? []);
    setCategories(categoryRows ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function edit(product: Product) {
    setForm({
      id: product.id,
      category_id: product.category_id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: String(product.price),
      compare_at_price:
        product.compare_at_price === null ? "" : String(product.compare_at_price),
      weight_or_volume: product.weight_or_volume,
      stock_quantity: String(product.stock_quantity),
      image_url: product.image_url,
      benefits: product.benefits.join("\n"),
      is_featured: product.is_featured,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onUpload(file: File) {
    setUploading(true);
    const supabase = createClient();
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage
      .from("product-images")
      .upload(path, file, { upsert: false });
    if (error) {
      toast.error(error.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    setForm((current) => ({ ...current, image_url: data.publicUrl }));
    toast.success("Image uploaded");
    setUploading(false);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (form.category_id === "") {
      toast.error("Select a category");
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const payload = {
      category_id: Number(form.category_id),
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      description: form.description.trim(),
      price: Number(form.price),
      compare_at_price: form.compare_at_price
        ? Number(form.compare_at_price)
        : null,
      weight_or_volume: form.weight_or_volume.trim(),
      stock_quantity: Number(form.stock_quantity),
      image_url: form.image_url.trim(),
      benefits: form.benefits
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      is_featured: form.is_featured,
    };

    const result = form.id
      ? await supabase.from("products").update(payload).eq("id", form.id)
      : await supabase.from("products").insert(payload);

    setSaving(false);
    if (result.error) {
      toast.error(result.error.message);
      return;
    }
    toast.success(form.id ? "Product updated" : "Product added");
    setForm(emptyForm);
    await load();
  }

  async function onDelete(id: number) {
    if (!confirm("Delete this product?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Product deleted");
    await load();
  }

  async function toggleFeatured(product: Product) {
    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .update({ is_featured: !product.is_featured })
      .eq("id", product.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await load();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
      <form
        onSubmit={onSave}
        className="h-fit rounded-3xl border border-forest/10 bg-white p-6"
      >
        <h1 className="font-display text-3xl">
          {form.id ? "Edit product" : "Add product"}
        </h1>
        <div className="mt-4 space-y-3">
          <select
            required
            value={form.category_id}
            onChange={(e) =>
              setForm({
                ...form,
                category_id: e.target.value ? Number(e.target.value) : "",
              })
            }
            className="w-full rounded-xl border border-forest/15 px-3 py-2.5"
          >
            <option value="">Category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Name"
            value={form.name}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value,
                slug: form.id ? form.slug : slugify(e.target.value),
              })
            }
            className="w-full rounded-xl border border-forest/15 px-3 py-2.5"
          />
          <input
            required
            placeholder="slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="w-full rounded-xl border border-forest/15 px-3 py-2.5"
          />
          <textarea
            required
            placeholder="Description"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-forest/15 px-3 py-2.5"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              min="0"
              step="0.01"
              placeholder="Price (PKR)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="rounded-xl border border-forest/15 px-3 py-2.5"
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Compare at"
              value={form.compare_at_price}
              onChange={(e) =>
                setForm({ ...form, compare_at_price: e.target.value })
              }
              className="rounded-xl border border-forest/15 px-3 py-2.5"
            />
            <input
              required
              placeholder="Weight / volume"
              value={form.weight_or_volume}
              onChange={(e) =>
                setForm({ ...form, weight_or_volume: e.target.value })
              }
              className="rounded-xl border border-forest/15 px-3 py-2.5"
            />
            <input
              required
              type="number"
              min="0"
              placeholder="Stock"
              value={form.stock_quantity}
              onChange={(e) =>
                setForm({ ...form, stock_quantity: e.target.value })
              }
              className="rounded-xl border border-forest/15 px-3 py-2.5"
            />
          </div>
          <input
            placeholder="Image URL"
            value={form.image_url}
            onChange={(e) => setForm({ ...form, image_url: e.target.value })}
            className="w-full rounded-xl border border-forest/15 px-3 py-2.5"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void onUpload(file);
            }}
          />
          {uploading ? (
            <p className="text-xs text-forest/60">Uploading image…</p>
          ) : null}
          <textarea
            placeholder="Benefits (one per line)"
            rows={4}
            value={form.benefits}
            onChange={(e) => setForm({ ...form, benefits: e.target.value })}
            className="w-full rounded-xl border border-forest/15 px-3 py-2.5"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) =>
                setForm({ ...form, is_featured: e.target.checked })
              }
            />
            Featured product
          </label>
        </div>
        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-50"
          >
            {saving ? "Saving…" : form.id ? "Update" : "Add product"}
          </button>
          {form.id ? (
            <button
              type="button"
              onClick={() => setForm(emptyForm)}
              className="rounded-full bg-white px-5 py-2.5 text-sm ring-1 ring-forest/15"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <div className="overflow-hidden rounded-3xl border border-forest/10 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-cream-dark">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-t border-forest/10">
                <td className="px-4 py-3">
                  <div className="font-medium">{product.name}</div>
                  <div className="text-xs text-forest/50">
                    {product.weight_or_volume}
                    {product.is_featured ? " · Featured" : ""}
                  </div>
                </td>
                <td className="px-4 py-3">{formatPkr(Number(product.price))}</td>
                <td className="px-4 py-3">{product.stock_quantity}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="underline"
                      onClick={() => edit(product)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="underline"
                      onClick={() => toggleFeatured(product)}
                    >
                      {product.is_featured ? "Unfeature" : "Feature"}
                    </button>
                    <button
                      type="button"
                      className="text-red-700 underline"
                      onClick={() => onDelete(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
