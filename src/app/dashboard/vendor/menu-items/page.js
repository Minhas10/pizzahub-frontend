"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { inputCls } from "@/app/components/DashboardShell";
import { apiFetch, CATEGORIES } from "@/app/lib/api";
import { toast } from "@/app/components/Toaster";
const badge = s => ({ pending: "bg-amber-100 text-amber-800", approved: "bg-green-100 text-green-800", rejected: "bg-red-100 text-red-800", inactive: "bg-gray-200 text-gray-700" }[s] || "bg-gray-100");
export default function MyMenuItems() {
  const [items, setItems] = useState(null); const [err, setErr] = useState(""); const [editing, setEditing] = useState(null);
  const load = useCallback(() => apiFetch("/api/vendor/menu-items").then(d => setItems(d.items)).catch(e => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function toggle(it) { try { await apiFetch(`/api/vendor/menu-items/${it.id}/availability`, { method: "PATCH", body: JSON.stringify({ isActive: !it.isActive }) }); toast(!it.isActive ? "Item activated" : "Item deactivated"); load(); } catch (e) { toast(e.message, "error"); } }
  async function del(id) { if (!confirm("Delete this menu item?")) return; try { await apiFetch(`/api/vendor/menu-items/${id}`, { method: "DELETE" }); toast("Item deleted"); load(); } catch (e) { toast(e.message, "error"); } }
  async function save(e) { e.preventDefault(); try { await apiFetch(`/api/vendor/menu-items/${editing.id}`, { method: "PUT", body: JSON.stringify({ itemName: editing.itemName, category: editing.category, description: editing.description, price: Number(editing.price), location: editing.location, images: editing.images }) }); toast("Item updated — sent back for admin approval"); setEditing(null); load(); } catch (x) { toast(x.message, "error"); } }
  return <DashboardShell role="vendor" title="My Menu Items">
    <Link href="/dashboard/vendor/add" className="mb-5 inline-block rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white">+ Add Menu Item</Link>
    {editing ? <form onSubmit={save} className="mb-6 grid gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:grid-cols-2">
      <input className={inputCls} value={editing.itemName} onChange={e => setEditing({ ...editing, itemName: e.target.value })} required placeholder="Item name" />
      <select className={inputCls} value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
      <input className={inputCls} type="number" step="0.01" min="0.01" value={editing.price} onChange={e => setEditing({ ...editing, price: e.target.value })} required placeholder="Price" />
      <input className={inputCls} value={editing.location} onChange={e => setEditing({ ...editing, location: e.target.value })} required placeholder="Location" />
      <textarea className={`${inputCls} sm:col-span-2`} rows={3} value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} required placeholder="Description" />
      <div className="flex gap-2"><button className="rounded-full bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-white">Save Changes</button><button type="button" onClick={() => setEditing(null)} className="rounded-full border border-[var(--color-border)] px-5 py-2 text-sm font-semibold">Cancel</button></div>
    </form> : null}
    {err ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{err}</p> : !items ? <p className="text-sm">Loading…</p> : !items.length ? <p className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center text-sm">No menu items yet.</p> :
      <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"><table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-[var(--color-cream-soft)]"><tr>{["Item", "Category", "Price", "Approval", "Active", "Actions"].map(h => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{items.map(it => <tr key={it.id} className="border-t border-[var(--color-border)]">
          <td className="px-4 py-3"><span className="flex items-center gap-3">{it.image ? <img src={it.image} alt="" className="h-10 w-14 rounded-lg object-cover" /> : "🍕"}<span><strong>{it.itemName}</strong><span className="block text-xs text-[var(--color-text-muted)]">{it.location}</span></span></span></td>
          <td className="px-4 py-3">{it.category}</td><td className="px-4 py-3">${Number(it.price).toFixed(2)}</td>
          <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${badge(it.status)}`}>{it.status}</span></td>
          <td className="px-4 py-3">{it.isActive ? "Yes" : "No"}</td>
          <td className="px-4 py-3"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setEditing(it)} className="rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-semibold">Edit</button><button type="button" onClick={() => toggle(it)} className="rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-semibold">{it.isActive ? "Deactivate" : "Activate"}</button><button type="button" onClick={() => del(it.id)} className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600">Delete</button></div></td>
        </tr>)}</tbody></table></div>}
  </DashboardShell>;
}
