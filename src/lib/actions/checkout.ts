"use server";

import { deliveryFeeFor } from "@/lib/constants";
import type { PlacedOrderSummary } from "@/lib/cart-types";
import { isValidPkMobile, normalizePkMobile } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/public";

export type CheckoutInput = {
  customerName: string;
  phone: string;
  whatsappPhone?: string;
  city: string;
  address: string;
  notes?: string;
  items: { productId: number; quantity: number }[];
};

export type CheckoutResult =
  | { ok: true; order: PlacedOrderSummary }
  | { ok: false; error: string };

export async function placeCodOrder(
  input: CheckoutInput,
): Promise<CheckoutResult> {
  const supabase = createPublicClient();
  if (!supabase) {
    return {
      ok: false,
      error: "Store is not connected yet. Add your Supabase keys in .env.local.",
    };
  }

  const name = input.customerName.trim();
  const phone = normalizePkMobile(input.phone);
  const whatsapp = input.whatsappPhone
    ? normalizePkMobile(input.whatsappPhone)
    : "";
  const city = input.city.trim();
  const address = input.address.trim();

  if (name.length < 2) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (!isValidPkMobile(phone)) {
    return {
      ok: false,
      error: "Enter a valid Pakistani mobile number (03XXXXXXXXX).",
    };
  }
  if (whatsapp && !isValidPkMobile(whatsapp)) {
    return {
      ok: false,
      error: "Enter a valid WhatsApp number (03XXXXXXXXX).",
    };
  }
  if (city.length < 2) {
    return { ok: false, error: "Please enter your city." };
  }
  if (address.length < 8) {
    return { ok: false, error: "Please enter a complete delivery address." };
  }
  if (!input.items.length) {
    return { ok: false, error: "Your cart is empty." };
  }

  const { data, error } = await supabase.rpc("place_cod_order", {
    p_customer_name: name,
    p_phone: phone,
    p_whatsapp_phone: whatsapp || null,
    p_city: city,
    p_address: address,
    p_notes: input.notes?.trim() || null,
    p_items: input.items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
    })),
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  const payload = data as Record<string, unknown> | null;
  if (!payload || typeof payload.order_number !== "string") {
    return { ok: false, error: "Could not place the order. Please try again." };
  }

  const subtotal = Number(payload.subtotal);
  const deliveryFee = Number(payload.delivery_fee ?? deliveryFeeFor(subtotal));

  return {
    ok: true,
    order: {
      order_number: payload.order_number,
      customer_name: String(payload.customer_name ?? name),
      phone: String(payload.phone ?? phone),
      city: String(payload.city ?? city),
      address: String(payload.address ?? address),
      subtotal,
      delivery_fee: deliveryFee,
      total_amount: Number(payload.total_amount),
      status: String(payload.status ?? "pending"),
      payment_method: String(payload.payment_method ?? "COD"),
      items: input.items.map((item) => ({
        name: `Item #${item.productId}`,
        quantity: item.quantity,
        unit_price: 0,
      })),
    },
  };
}
