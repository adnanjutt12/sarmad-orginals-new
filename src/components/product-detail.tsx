"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import type { Product } from "@/lib/database.types";
import { formatPkr } from "@/lib/format";
import { useCart } from "@/context/cart-context";
import { ProductImage } from "@/components/product-image";

export function ProductDetail({
  product,
  variants,
}: {
  product: Product;
  variants: Product[];
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const inStock = product.stock_quantity > 0;
  const hasDiscount =
    product.compare_at_price !== null &&
    Number(product.compare_at_price) > Number(product.price);

  const sizes = useMemo(
    () => (variants.length ? variants : [product]),
    [variants, product],
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-cream-dark">
        <ProductImage
          src={product.image_url}
          alt={product.name}
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-gold">
          Sarmad Original
        </p>
        <h1 className="mt-2 font-display text-4xl text-forest">{product.name}</h1>
        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-2xl font-semibold">
            {formatPkr(Number(product.price))}
          </span>
          {hasDiscount ? (
            <span className="text-forest/40 line-through">
              {formatPkr(Number(product.compare_at_price))}
            </span>
          ) : null}
        </div>
        <p className="mt-4 leading-7 text-forest/75">{product.description}</p>

        {sizes.length > 1 ? (
          <div className="mt-6">
            <p className="text-sm font-medium">Weight / size</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {sizes.map((variant) => {
                const active = variant.slug === product.slug;
                return (
                  <Link
                    key={variant.id}
                    href={`/products/${variant.slug}`}
                    className={`rounded-full px-4 py-2 text-sm ${
                      active
                        ? "bg-forest text-cream"
                        : "bg-white ring-1 ring-forest/15 hover:bg-cream-dark"
                    }`}
                  >
                    {variant.weight_or_volume}
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="mt-6 text-sm text-forest/70">
            Size: <strong>{product.weight_or_volume}</strong>
          </p>
        )}

        <p className="mt-4 text-sm">
          {inStock ? (
            <span className="font-medium text-forest-deep">
              In stock · {product.stock_quantity} available
            </span>
          ) : (
            <span className="font-medium text-red-700">Out of stock</span>
          )}
        </p>

        {product.benefits?.length ? (
          <ul className="mt-6 space-y-2">
            {product.benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 text-gold" />
                {benefit}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-8 flex items-center gap-3">
          <div className="inline-flex items-center rounded-full border border-forest/15 bg-white">
            <button
              type="button"
              className="p-3"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-medium">{qty}</span>
            <button
              type="button"
              className="p-3"
              onClick={() =>
                setQty((q) => Math.min(product.stock_quantity || 1, q + 1))
              }
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            disabled={!inStock}
            onClick={() => addItem(product, qty)}
            className="flex-1 rounded-full bg-forest py-3 text-sm font-semibold text-cream disabled:opacity-50"
          >
            Add to Cart
          </button>
          <button
            type="button"
            disabled={!inStock}
            onClick={() => {
              addItem(product, qty);
              router.push("/checkout");
            }}
            className="flex-1 rounded-full bg-gold py-3 text-sm font-semibold text-forest disabled:opacity-50"
          >
            Buy Now (COD)
          </button>
        </div>
      </div>
    </div>
  );
}
