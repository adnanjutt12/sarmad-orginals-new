"use server";

import { normalizePkMobile } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/public";

export type TrackedOrder = {
  found: boolean;
  order_number?: string;
  status?: string;
  customer_name?: string;
  city?: string;
  subtotal?: number;
  delivery_fee?: number;
  total_amount?: number;
  payment_method?: string;
  created_at?: string;
  items?: { product_name: string; quantity: number; unit_price: number }[];
};

export async function trackOrder(
  orderNumber: string,
  phone: string,
): Promise<{ ok: true; data: TrackedOrder } | { ok: false; error: string }> {
  const supabase = createPublicClient();
  if (!supabase) {
    return {
      ok: false,
      error: "Store is not connected yet. Add your Supabase keys in .env.local.",
    };
  }

  const { data, error } = await supabase.rpc("track_cod_order", {
    p_order_number: orderNumber.trim().toUpperCase(),
    p_phone: normalizePkMobile(phone),
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, data: data as TrackedOrder };
}
