"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/app/components/DashboardShell";
import { apiFetch } from "@/app/lib/api";
import { toast } from "@/app/components/Toaster";
const badge = s => ({ pending: "bg-amber-100 text-amber-800", accepted: "bg-green-100 text-green-800", rejected: "bg-red-100 text-red-800", cancelled: "bg-gray-200 text-gray-700" }[s] || "bg-gray-100");
export default function MyOrders() {
  const [orders, setOrders] = useState(null); const [err, setErr] = useState("");
  const load = useCallback(() => apiFetch("/api/orders/customer").then(d => setOrders(d.orders)).catch(e => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function cancel(id) { try { await apiFetch(`/api/orders/customer/${id}/cancel`, { method: "PATCH" }); toast("Order cancelled"); load(); } catch (e) { toast(e.message, "error"); } }
  return <DashboardShell role="customer" title="My Orders">
    {err ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{err}</p> : !orders ? <p className="text-sm">Loading…</p> : !orders.length ? <p className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center text-sm">No orders yet. <Link href="/menu" className="font-bold text-[var(--color-primary)] underline">Browse the menu</Link></p> :
      <div className="space-y-4">{orders.map(o => (
        <article key={o.id} className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:flex-row">
          {o.itemImage ? <img src={o.itemImage} alt="" className="h-24 w-full rounded-xl object-cover sm:w-32" /> : <span className="flex h-24 w-full items-center justify-center rounded-xl bg-[var(--color-cream-soft)] text-3xl sm:w-32">🍕</span>}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><h3 className="font-heading font-bold">{o.itemName}</h3><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${badge(o.status)}`}>{o.status}</span></div>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">{o.vendorName} · Delivery {o.deliveryDate} · ${Number(o.price).toFixed(2)}</p>
            <p className="text-sm text-[var(--color-text-muted)]">Address: {o.deliveryAddress}{o.message ? ` · “${o.message}”` : ""}</p>
            <p className="text-xs text-[var(--color-text-muted)]">Ordered {new Date(o.createdAt).toLocaleString()}</p>
          </div>
          {o.status === "pending" ? <button type="button" onClick={() => cancel(o.id)} className="self-start rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">Cancel Order</button> : null}
        </article>))}</div>}
  </DashboardShell>;
}
