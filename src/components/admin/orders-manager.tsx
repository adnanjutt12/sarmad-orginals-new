"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { Order, OrderItem } from "@/lib/database.types";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import { formatPkPhoneDisplay } from "@/lib/constants";
import { formatPkr } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

type OrderRow = Order & { order_items: OrderItem[] };

export function OrdersManager() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [status, setStatus] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    const supabase = createClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }
    setOrders((data as OrderRow[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      const statusOk = status === "all" || order.status === status;
      const searchOk =
        !q ||
        order.order_number.toLowerCase().includes(q) ||
        order.phone.includes(q) ||
        order.customer_name.toLowerCase().includes(q);
      return statusOk && searchOk;
    });
  }, [orders, query, status]);

  async function updateStatus(id: number, next: OrderStatus) {
    const supabase = createClient();
    const { error } = await supabase
      .from("orders")
      .update({ status: next })
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Order status updated");
    await load();
  }

  return (
    <div>
      <h1 className="font-display text-3xl">COD Orders</h1>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search phone or SRM-XXXX"
          className="w-full rounded-xl border border-forest/15 bg-white px-3 py-2.5 sm:max-w-sm"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-forest/15 bg-white px-3 py-2.5"
        >
          <option value="all">All statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="mt-8 text-forest/60">Loading orders…</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-forest/10 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-cream-dark text-forest/70">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <Fragment key={order.id}>
                  <tr className="border-t border-forest/10">
                    <td className="px-4 py-3 font-semibold">
                      {order.order_number}
                      <div className="text-xs font-normal text-forest/50">
                        {new Date(order.created_at).toLocaleString("en-PK")}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {order.customer_name}
                      <div className="text-xs text-forest/50">
                        {formatPkPhoneDisplay(order.phone)} · {order.city}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {formatPkr(Number(order.total_amount))}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateStatus(order.id, e.target.value as OrderStatus)
                        }
                        className="rounded-lg border border-forest/15 px-2 py-1"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="text-sm font-medium text-forest underline"
                        onClick={() =>
                          setOpenId(openId === order.id ? null : order.id)
                        }
                      >
                        {openId === order.id ? "Hide" : "Details"}
                      </button>
                    </td>
                  </tr>
                  {openId === order.id ? (
                    <tr className="bg-cream/60">
                      <td colSpan={5} className="px-4 py-4 text-sm">
                        <p>
                          <strong>Address:</strong> {order.address}
                        </p>
                        {order.notes ? (
                          <p className="mt-1">
                            <strong>Notes:</strong> {order.notes}
                          </p>
                        ) : null}
                        <p className="mt-2 font-medium">Items</p>
                        <ul className="mt-1 list-disc pl-5">
                          {order.order_items.map((item) => (
                            <li key={item.id}>
                              {item.product_name} × {item.quantity} —{" "}
                              {formatPkr(Number(item.unit_price))}
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-forest/60">No orders yet.</p>
          ) : null}
        </div>
      )}
    </div>
  );
}
