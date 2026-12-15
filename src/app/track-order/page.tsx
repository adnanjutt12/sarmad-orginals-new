"use client";

import { useState } from "react";
import { toast } from "sonner";
import { trackOrder, type TrackedOrder } from "@/lib/actions/track";
import { ESTIMATED_DELIVERY, ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import { formatPkr, normalizePkMobile } from "@/lib/format";

const LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackedOrder | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const response = await trackOrder(orderNumber, phone);
    setLoading(false);
    if (!response.ok) {
      toast.error(response.error);
      return;
    }
    setResult(response.data);
    if (!response.data.found) {
      toast.error("No order found. Check the order number and phone.");
    }
  }

  const status = result?.status as OrderStatus | undefined;

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl">Track your order</h1>
      <p className="mt-2 text-sm text-forest/70">
        Enter your order number (SRM-XXXX) and the mobile number used at
        checkout.
      </p>
      <form
        onSubmit={onSubmit}
        className="mt-8 space-y-4 rounded-3xl border border-forest/10 bg-white p-6"
      >
        <div>
          <label className="text-sm font-medium" htmlFor="orderNumber">
            Order Number
          </label>
          <input
            id="orderNumber"
            required
            placeholder="SRM-1001"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            className="mt-1 w-full rounded-xl border border-forest/15 px-3 py-2.5 outline-none ring-gold/40 focus:ring-2"
          />
        </div>
        <div>
          <label className="text-sm font-medium" htmlFor="phone">
            Phone Number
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
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-forest py-3 text-sm font-semibold text-cream disabled:opacity-50"
        >
          {loading ? "Checking…" : "Check status"}
        </button>
      </form>

      {result?.found ? (
        <div className="mt-6 rounded-3xl border border-forest/10 bg-white p-6">
          <p className="text-sm text-forest/60">Live status</p>
          <p className="font-display text-3xl">
            {status ? LABELS[status] : result.status}
          </p>
          <p className="mt-1 text-sm text-forest/70">{result.order_number}</p>
          <ol className="mt-6 grid grid-cols-4 gap-2 text-center text-[11px] sm:text-xs">
            {ORDER_STATUSES.filter((s) => s !== "cancelled").map((step) => {
              const activeIndex = ORDER_STATUSES.indexOf(status ?? "pending");
              const stepIndex = ORDER_STATUSES.indexOf(step);
              const done = status === "cancelled" ? false : stepIndex <= activeIndex;
              return (
                <li
                  key={step}
                  className={`rounded-full py-2 ${
                    done ? "bg-forest text-cream" : "bg-cream-dark text-forest/50"
                  }`}
                >
                  {LABELS[step]}
                </li>
              );
            })}
          </ol>
          {status === "cancelled" ? (
            <p className="mt-4 text-sm text-red-700">This order was cancelled.</p>
          ) : (
            <p className="mt-4 text-sm text-forest/70">
              Typical delivery window: {ESTIMATED_DELIVERY}.
            </p>
          )}
          {result.items?.length ? (
            <ul className="mt-4 space-y-1 text-sm">
              {result.items.map((item) => (
                <li key={item.product_name} className="flex justify-between">
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <span>{formatPkr(Number(item.unit_price) * item.quantity)}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {result.total_amount != null ? (
            <p className="mt-3 font-semibold">
              COD total: {formatPkr(Number(result.total_amount))}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
