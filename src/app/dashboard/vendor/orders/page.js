"use client";
import { useCallback, useEffect, useState } from "react";
import DashboardShell from "@/app/components/DashboardShell";
import { apiFetch } from "@/app/lib/api";
import { toast } from "@/app/components/Toaster";
const badge = s => ({ pending: "bg-amber-100 text-amber-800", accepted: "bg-green-100 text-green-800", rejected: "bg-red-100 text-red-800", cancelled: "bg-gray-200 text-gray-700" }[s] || "bg-gray-100");
export default function VendorOrders() {
  const [orders, setOrders] = useState(null); const [err, setErr] = useState("");
  const load = useCallback(() => apiFetch("/api/orders/vendor").then(d => setOrders(d.orders)).catch(e => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function act(id, action) { try { await apiFetch(`/api/orders/vendor/${id}`, { method: "PATCH", body: JSON.stringify({ action }) }); toast(`Order ${action === "accept" ? "accepted" : "rejected"}`); load(); } catch (e) { toast(e.message, "error"); } }
  return <DashboardShell role="vendor" title="Customer Orders">
    {err ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{err}</p> : !orders ? <p className="text-sm">Loading…</p> : !orders.length ? <p className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center text-sm">No customer orders for your items yet.</p> :
      <div className="space-y-4">{orders.map(o => (
        <article key={o.id} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="flex flex-wrap items-center gap-2"><h3 className="font-heading font-bold">{o.itemName}</h3><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${badge(o.status)}`}>{o.status}</span></div>
          <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">Customer: {o.customerName} ({o.customerEmail}) · Delivery {o.deliveryDate} · Address: {o.deliveryAddress}</p>
          {o.message ? <p className="text-sm text-[var(--color-text-muted)]">Message: “{o.message}”</p> : null}
          {o.status === "pending" ? <div className="mt-4 flex gap-2"><button type="button" onClick={() => act(o.id, "accept")} className="rounded-full bg-green-600 px-5 py-2 text-sm font-semibold text-white">Accept</button><button type="button" onClick={() => act(o.id, "reject")} className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white">Reject</button></div> : null}
        </article>))}</div>}
  </DashboardShell>;
}
