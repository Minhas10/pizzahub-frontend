"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, ShoppingBag, XCircle } from "lucide-react";
import DashboardShell, { StatCard, BarList } from "@/app/components/DashboardShell";
import { apiFetch } from "@/app/lib/api";
export default function CustomerOverview() {
  const [d, setD] = useState(null); const [e, setE] = useState("");
  useEffect(() => { apiFetch("/api/dashboard/customer").then(setD).catch(x => setE(x.message)); }, []);
  return <DashboardShell role="customer" title="Customer Overview">
    {e ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{e}</p> : !d ? <p className="text-sm">Loading…</p> : <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Orders" value={d.stats.total} Icon={ShoppingBag} /><StatCard label="Pending" value={d.stats.pending} Icon={Clock3} /><StatCard label="Accepted" value={d.stats.accepted} Icon={CheckCircle2} /><StatCard label="Rejected" value={d.stats.rejected} Icon={XCircle} />
      </div>
      <div className="mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"><h2 className="mb-4 font-heading text-lg font-bold">Orders by Status</h2><BarList data={d.byStatus} labelKey="status" /></div>
    </>}
  </DashboardShell>;
}
