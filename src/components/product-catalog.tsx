"use client";

import { useMemo, useState } from "react";
import type { Category } from "@/lib/database.types";
import type { ProductWithCategory } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

export function ProductCatalog({
  categories,
  products,
}: {
  categories: Category[];
  products: ProductWithCategory[];
}) {
  const [active, setActive] = useState<string>("all");

  const filtered = useMemo(() => {
    if (active === "all") return products;
    if (active === "featured") return products.filter((p) => p.is_featured);
    return products.filter((p) => p.categories?.slug === active);
  }, [active, products]);

  const tabs = [
    { slug: "all", name: "All" },
    { slug: "featured", name: "Featured" },
    ...categories.map((c) => ({ slug: c.slug, name: c.name })),
  ];

  return (
    <section id="shop" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Shop natural
          </p>
          <h2 className="mt-2 font-display text-3xl text-forest sm:text-4xl">
            Featured Products
          </h2>
        </div>
      </div>

      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {tabs.map((tab) => {
          const selected = active === tab.slug;
          return (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setActive(tab.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                selected
                  ? "bg-forest text-cream"
                  : "bg-white text-forest ring-1 ring-forest/15 hover:bg-cream-dark"
              }`}
            >
              {tab.name}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-forest/20 bg-white p-8 text-center text-forest/70">
          Products will appear here once you run{" "}
          <code className="rounded bg-cream-dark px-1.5 py-0.5 text-sm">
            supabase/schema.sql
          </code>{" "}
          and add your Supabase keys.
        </p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
