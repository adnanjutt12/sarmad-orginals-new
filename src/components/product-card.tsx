"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/database.types";
import { formatPkr } from "@/lib/format";
import { useCart } from "@/context/cart-context";
import { ProductImage } from "@/components/product-image";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const inStock = product.stock_quantity > 0;
  const hasDiscount =
    product.compare_at_price !== null &&
    Number(product.compare_at_price) > Number(product.price);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/3] overflow-hidden bg-cream-dark"
      >
        <ProductImage src={product.image_url} alt={product.name} />
        {hasDiscount ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber px-2.5 py-1 text-xs font-semibold text-forest">
            Save{" "}
            {formatPkr(Number(product.compare_at_price) - Number(product.price))}
          </span>
        ) : null}
        {product.is_featured ? (
          <span className="absolute right-3 top-3 rounded-full bg-forest px-2.5 py-1 text-xs font-medium text-gold">
            Featured
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs uppercase tracking-wider text-forest/50">
          {product.weight_or_volume}
        </p>
        <Link href={`/products/${product.slug}`} className="mt-1">
          <h3 className="font-display text-xl text-forest">{product.name}</h3>
        </Link>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-semibold text-forest">
            {formatPkr(Number(product.price))}
          </span>
          {hasDiscount ? (
            <span className="text-sm text-forest/40 line-through">
              {formatPkr(Number(product.compare_at_price))}
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-xs text-forest/55">
          {inStock ? `${product.stock_quantity} in stock` : "Out of stock"}
        </p>
        <button
          type="button"
          disabled={!inStock}
          onClick={() => addItem(product, 1)}
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag className="h-4 w-4" />
          Add to Cart
        </button>
      </div>
    </article>
  );
}
