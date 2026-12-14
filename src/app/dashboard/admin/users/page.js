"use client";
import { useCallback, useEffect, useState } from "react";
import DashboardShell, { inputCls } from "@/app/components/DashboardShell";
import { apiFetch } from "@/app/lib/api";
import { toast } from "@/app/components/Toaster";
export default function ManageUsers() {
  const [data, setData] = useState(null); const [search, setSearch] = useState(""); const [role, setRole] = useState(""); const [page, setPage] = useState(1); const [err, setErr] = useState("");
  const load = useCallback(() => { const q = new URLSearchParams({ page: String(page) }); if (search) q.set("search", search); if (role) q.set("role", role); apiFetch(`/api/admin/users?${q}`).then(setData).catch(e => setErr(e.message)); }, [search, role, page]);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);
  async function toggle(u) { try { await apiFetch(`/api/admin/users/${u.id}/block`, { method: "PATCH", body: JSON.stringify({ isBlocked: !u.isBlocked }) }); toast(u.isBlocked ? "User unblocked" : "User blocked"); load(); } catch (e) { toast(e.message, "error"); } }
  return <DashboardShell role="admin" title="Manage Users">
    <div className="mb-5 flex flex-wrap gap-3"><input className={`${inputCls} max-w-xs`} placeholder="Search by name or email" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /><select className={`${inputCls} max-w-[180px]`} value={role} onChange={e => { setRole(e.target.value); setPage(1); }}><option value="">All Roles</option><option value="customer">Customer</option><option value="vendor">Vendor</option><option value="admin">Admin</option></select></div>
    {err ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{err}</p> : !data ? <p className="text-sm">Loading…</p> :
      <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"><table className="w-full min-w-[680px] text-left text-sm">
        <thead className="bg-[var(--color-cream-soft)]"><tr>{["User", "Role", "Plan", "Status", "Action"].map(h => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{data.users.map(u => <tr key={u.id} className="border-t border-[var(--color-border)]">
          <td className="px-4 py-3"><strong>{u.name || "—"}</strong><span className="block text-xs text-[var(--color-text-muted)]">{u.email}</span></td>
          <td className="px-4 py-3 capitalize">{u.role}</td><td className="px-4 py-3 capitalize">{u.role === "vendor" ? u.subscriptionPlan : "—"}</td>
          <td className="px-4 py-3">{u.isBlocked ? <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">Blocked</span> : <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700">Active</span>}</td>
          <td className="px-4 py-3"><button type="button" onClick={() => toggle(u)} className={`rounded-full px-4 py-1.5 text-xs font-semibold ${u.isBlocked ? "bg-green-600 text-white" : "border border-red-300 text-red-600"}`}>{u.isBlocked ? "Unblock" : "Block"}</button></td>
        </tr>)}</tbody></table></div>}
    {data?.pages > 1 ? <div className="mt-5 flex items-center gap-3 text-sm"><button type="button" disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 font-semibold disabled:opacity-40">Previous</button>Page {data.page} of {data.pages}<button type="button" disabled={page >= data.pages} onClick={() => setPage(p => p + 1)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 font-semibold disabled:opacity-40">Next</button></div> : null}
  </DashboardShell>;
}
