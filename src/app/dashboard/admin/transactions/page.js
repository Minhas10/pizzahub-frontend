"use client";
import { useEffect, useState } from "react";
import DashboardShell from "@/app/components/DashboardShell";
import { apiFetch } from "@/app/lib/api";
export default function Transactions() {
  const [tx, setTx] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { apiFetch("/api/admin/transactions").then(d => setTx(d.transactions)).catch(e => setErr(e.message)); }, []);
  return <DashboardShell role="admin" title="Transactions">
    <p className="mb-4 text-xs text-[var(--color-text-muted)]">Records are written only after direct Stripe verification on the server. Admins cannot edit payment status here.</p>
    {err ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{err}</p> : !tx ? <p className="text-sm">Loading…</p> : !tx.length ? <p className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center text-sm">No verified transactions yet.</p> :
      <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"><table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-[var(--color-cream-soft)]"><tr>{["Vendor", "Plan", "Amount", "Status", "Stripe Session", "Date"].map(h => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{tx.map(t => <tr key={t.id} className="border-t border-[var(--color-border)]">
          <td className="px-4 py-3"><strong>{t.vendorName || "—"}</strong><span className="block text-xs text-[var(--color-text-muted)]">{t.vendorEmail}</span></td>
          <td className="px-4 py-3 capitalize">{t.plan}</td><td className="px-4 py-3">${Number(t.amount).toFixed(2)} {String(t.currency || "").toUpperCase()}</td>
          <td className="px-4 py-3"><span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700">{t.status}</span></td>
          <td className="max-w-[180px] truncate px-4 py-3 text-xs">{t.stripeSessionId || "—"}</td>
          <td className="px-4 py-3">{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "—"}</td>
        </tr>)}</tbody></table></div>}
  </DashboardShell>;
}
