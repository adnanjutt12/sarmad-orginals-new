"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/constants";
import { formatPkr } from "@/lib/format";
import { ProductImage } from "@/components/product-image";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
    deliveryFee,
    total,
  } = useCart();

  if (!isOpen) return null;

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-forest/40"
        aria-label="Close cart"
        onClick={closeCart}
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-forest/10 px-5 py-4">
          <h2 className="font-display text-2xl text-forest">Your Cart</h2>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-full p-2 hover:bg-cream-dark"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <p className="mt-10 text-center text-forest/70">
              Your cart is empty. Add honey, ghee, dry fruits, or attar to get
              started.
            </p>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex gap-3 rounded-xl border border-forest/10 bg-white p-3"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-cream-dark">
                    <ProductImage src={item.imageUrl} alt={item.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.name}</p>
                    <p className="text-xs text-forest/50">
                      {item.weightOrVolume}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatPkr(item.price)}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        className="rounded-full border border-forest/15 p-1"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="rounded-full border border-forest/15 p-1"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        className="ml-auto text-forest/50 hover:text-red-700"
                        onClick={() => removeItem(item.productId)}
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-forest/10 bg-white px-5 py-4">
          {remaining > 0 && items.length > 0 ? (
            <p className="mb-3 rounded-lg bg-cream-dark px-3 py-2 text-xs text-forest/80">
              Add {formatPkr(remaining)} more for <strong>FREE delivery</strong>.
            </p>
          ) : items.length > 0 ? (
            <p className="mb-3 rounded-lg bg-forest/10 px-3 py-2 text-xs font-medium text-forest">
              You unlocked FREE delivery across Pakistan.
            </p>
          ) : null}
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPkr(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>{deliveryFee === 0 ? "FREE" : formatPkr(deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatPkr(total)}</span>
            </div>
          </div>
          <Link
            href="/checkout"
            onClick={closeCart}
            className={`mt-4 flex items-center justify-center rounded-full bg-forest py-3 text-sm font-semibold text-cream ${
              items.length === 0 ? "pointer-events-none opacity-50" : ""
            }`}
          >
            Checkout with Cash on Delivery
          </Link>
        </div>
      </aside>
    </div>
  );
}
