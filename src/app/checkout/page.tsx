"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CityField } from "@/components/city-field";
import { LAST_ORDER_STORAGE_KEY, type PlacedOrderSummary } from "@/lib/cart-types";
import { placeCodOrder } from "@/lib/actions/checkout";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/constants";
import { formatPkr, isValidPkMobile, normalizePkMobile } from "@/lib/format";
import { useCart } from "@/context/cart-context";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, deliveryFee, total, clearCart } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!items.length) {
      toast.error("Your cart is empty.");
      return;
    }
    if (!isValidPkMobile(phone)) {
      toast.error("Enter a valid 11-digit Pakistani mobile number (03XXXXXXXXX).");
      return;
    }
    setSubmitting(true);
    const result = await placeCodOrder({
      customerName,
      phone,
      whatsappPhone: phone,
      city,
      address,
      notes,
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    });
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    const summary: PlacedOrderSummary = {
      ...result.order,
      items: items.map((item) => ({
        name: `${item.name} (${item.weightOrVolume})`,
        quantity: item.quantity,
        unit_price: item.price,
      })),
    };
    sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(summary));
    clearCart();
    toast.success("Order placed. Pay cash when your parcel arrives.");
    router.push(`/order-success/${result.order.order_number}`);
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_0.8fr]">
      <form
        onSubmit={onSubmit}
        className="rounded-3xl border border-forest/10 bg-white p-6 shadow-sm"
      >
        <h1 className="font-display text-3xl">Cash on Delivery Checkout</h1>
        <p className="mt-2 text-sm text-forest/70">
          Fill in your details. You will pay in cash when the parcel arrives.
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium" htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-forest/15 px-3 py-2.5 outline-none ring-gold/40 focus:ring-2"
            />
          </div>
          <div>
            <label className="text-sm font-medium" htmlFor="phone">
              Mobile Number
            </label>
            <input
              id="phone"
              required
              inputMode="numeric"
              placeholder="03XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(normalizePkMobile(e.target.value).slice(0, 11))}
              className="mt-1 w-full rounded-xl border border-forest/15 px-3 py-2.5 outline-none ring-gold/40 focus:ring-2"
            />
            <p className="mt-1 text-xs text-forest/50">
              11-digit Pakistani format, e.g. 03001234567
            </p>
          </div>
          <CityField value={city} onChange={setCity} />
          <div>
            <label className="text-sm font-medium" htmlFor="address">
              Complete Delivery Address
            </label>
            <textarea
              id="address"
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded-xl border border-forest/15 px-3 py-2.5 outline-none ring-gold/40 focus:ring-2"
            />
          </div>
          <div>
            <label className="text-sm font-medium" htmlFor="notes">
              Order Notes (optional)
            </label>
            <textarea
              id="notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-forest/15 px-3 py-2.5 outline-none ring-gold/40 focus:ring-2"
            />
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-forest px-4 py-3 text-sm text-cream">
          <strong>Payment Method:</strong> Cash on Delivery (Pay cash when your
          parcel arrives)
        </div>

        <button
          type="submit"
          disabled={submitting || items.length === 0}
          className="mt-6 w-full rounded-full bg-gold py-3 text-sm font-semibold text-forest disabled:opacity-50"
        >
          {submitting ? "Placing order…" : "Place COD Order"}
        </button>
      </form>

      <aside className="h-fit rounded-3xl border border-forest/10 bg-white p-6">
        <h2 className="font-display text-2xl">Order summary</h2>
        {items.length === 0 ? (
          <p className="mt-4 text-sm text-forest/70">Your cart is empty.</p>
        ) : (
          <ul className="mt-4 space-y-3 text-sm">
            {items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-3">
                <span>
                  {item.name} ({item.weightOrVolume}) × {item.quantity}
                </span>
                <span className="font-medium">
                  {formatPkr(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 space-y-1 border-t border-forest/10 pt-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatPkr(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery</span>
            <span>{deliveryFee === 0 ? "FREE" : formatPkr(deliveryFee)}</span>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>{formatPkr(total)}</span>
          </div>
        </div>
        <p className="mt-3 text-xs text-forest/55">
          Flat Rs. 250 delivery across Pakistan. FREE delivery on orders above{" "}
          {formatPkr(FREE_DELIVERY_THRESHOLD)}.
        </p>
      </aside>
    </div>
  );
}
