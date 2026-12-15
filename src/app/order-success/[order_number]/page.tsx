"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { LAST_ORDER_STORAGE_KEY, type PlacedOrderSummary } from "@/lib/cart-types";
import {
  BRAND,
  ESTIMATED_DELIVERY,
  getWhatsAppNumber,
} from "@/lib/constants";
import { formatPkr } from "@/lib/format";

export default function OrderSuccessPage(props: {
  params: Promise<{ order_number: string }>;
}) {
  const { order_number } = use(props.params);
  const [order, setOrder] = useState<PlacedOrderSummary | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LAST_ORDER_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PlacedOrderSummary;
      if (parsed.order_number === order_number) setOrder(parsed);
    } catch {
      // ignore
    }
  }, [order_number]);

  const waNumber = getWhatsAppNumber();
  const waText = encodeURIComponent(
    `Assalamualaikum, I just placed COD order ${order_number} with ${BRAND.name}. Please confirm.`,
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-forest/10 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Order confirmed
        </p>
        <h1 className="mt-3 font-display text-4xl">Thank you</h1>
        <p className="mt-3 text-forest/70">
          Your Cash on Delivery order has been placed. Pay in cash when the
          parcel arrives.
        </p>
        <p className="mt-6 inline-block rounded-full bg-forest px-4 py-2 font-semibold tracking-wide text-gold">
          {order_number}
        </p>
        <p className="mt-4 text-sm">
          Estimated delivery: <strong>{ESTIMATED_DELIVERY}</strong>
        </p>
      </div>

      {order ? (
        <div className="mt-6 rounded-3xl border border-forest/10 bg-white p-6 text-sm">
          <h2 className="font-display text-2xl">Order summary</h2>
          <p className="mt-2 text-forest/70">
            {order.customer_name} · {order.city}
          </p>
          <p className="mt-1 text-forest/70">{order.address}</p>
          <ul className="mt-4 space-y-2">
            {order.items.map((item) => (
              <li key={`${item.name}-${item.quantity}`} className="flex justify-between">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{formatPkr(item.unit_price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-forest/10 pt-3 font-semibold">
            <span>Total (COD)</span>
            <span>{formatPkr(order.total_amount)}</span>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-center text-sm text-forest/70">
          Need the latest status? Track with your order number and phone.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={`https://wa.me/${waNumber}?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 rounded-full bg-[#25D366] py-3 text-center text-sm font-semibold text-white"
        >
          Confirm on WhatsApp
        </a>
        <Link
          href="/track-order"
          className="flex-1 rounded-full bg-forest py-3 text-center text-sm font-semibold text-cream"
        >
          Track this order
        </Link>
      </div>
    </div>
  );
}
