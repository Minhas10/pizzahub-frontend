"use client";
import { useCallback, useEffect, useState } from "react";
import DashboardShell, { inputCls } from "@/app/components/DashboardShell";
import { apiFetch } from "@/app/lib/api";
import { toast } from "@/app/components/Toaster";
export default function AdminMenuItems() {
  const [items, setItems] = useState(null); const [status, setStatus] = useState("pending"); const [search, setSearch] = useState(""); const [err, setErr] = useState("");
  const load = useCallback(() => { const q = new URLSearchParams(); if (status) q.set("status", status); if (search) q.set("search", search); apiFetch(`/api/admin/menu-items?${q}`).then(d => setItems(d.items)).catch(e => setErr(e.message)); }, [status, search]);
  useEffect(() => { load(); }, [load]);
  async function act(id, s) { try { await apiFetch(`/api/admin/menu-items/${id}/status`, { method: "PATCH", body: JSON.stringify({ status: s }) }); toast(`Item ${s}`); load(); } catch (e) { toast(e.message, "error"); } }
  async function del(id) { if (!confirm("Delete this menu item?")) return; try { await apiFetch(`/api/admin/menu-items/${id}`, { method: "DELETE" }); toast("Deleted"); load(); } catch (e) { toast(e.message, "error"); } }
  return <DashboardShell role="admin" title="Manage Menu Items">
    <div className="mb-5 flex flex-wrap gap-3"><input className={`${inputCls} max-w-xs`} placeholder="Search items" value={search} onChange={e => setSearch(e.target.value)} /><select className={`${inputCls} max-w-[200px]`} value={status} onChange={e => setStatus(e.target.value)}><option value="">All Statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="inactive">Inactive</option></select></div>
    {err ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{err}</p> : !items ? <p className="text-sm">Loading…</p> : !items.length ? <p className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center text-sm">No items in this view.</p> :
      <div className="space-y-4">{items.map(it => (
        <article key={it.id} className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:flex-row">
          {it.image ? <img src={it.image} alt="" className="h-24 w-full rounded-xl object-cover sm:w-32" /> : <span className="flex h-24 w-full items-center justify-center rounded-xl bg-[var(--color-cream-soft)] text-3xl sm:w-32">🍕</span>}
          <div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2"><strong className="font-heading">{it.itemName}</strong><span className="rounded-full bg-[var(--color-cream-soft)] px-2.5 py-0.5 text-xs font-bold capitalize">{it.status}</span>{it.vendorPremium ? <span className="rounded-full bg-[var(--color-accent)]/30 px-2.5 py-0.5 text-xs font-bold">Premium</span> : null}</p>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">{it.category} · ${Number(it.price).toFixed(2)} · {it.location} · Vendor: {it.vendorName} ({it.vendorEmail})</p>
            <p className="line-clamp-2 text-sm text-[var(--color-text-muted)]">{it.description}</p></div>
          <div className="flex flex-wrap gap-2 self-start">
            {it.status !== "approved" ? <button type="button" onClick={() => act(it.id, "approved")} className="rounded-full bg-green-600 px-4 py-2 text-xs font-bold text-white">Approve</button> : null}
            {it.status !== "rejected" ? <button type="button" onClick={() => act(it.id, "rejected")} className="rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white">Reject</button> : null}
            {it.status === "approved" ? <button type="button" onClick={() => act(it.id, "inactive")} className="rounded-full border border-[var(--color-border)] px-4 py-2 text-xs font-bold">Mark Inactive</button> : null}
            <button type="button" onClick={() => del(it.id)} className="rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-600">Delete</button>
          </div>
        </article>))}</div>}
  </DashboardShell>;
}
