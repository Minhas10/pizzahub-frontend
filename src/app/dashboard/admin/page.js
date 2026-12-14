"use client";
import { useEffect, useState } from "react";
import { Clock3, Receipt, Users, UtensilsCrossed } from "lucide-react";
import DashboardShell, { StatCard } from "@/app/components/DashboardShell";
import { apiFetch } from "@/app/lib/api";
export default function AdminOverview() {
  const [d, setD] = useState(null); const [e, setE] = useState("");
  useEffect(() => { apiFetch("/api/admin/stats").then(setD).catch(x => setE(x.message)); }, []);
  return <DashboardShell role="admin" title="Admin Overview">
    {e ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{e}</p> : !d ? <p className="text-sm">Loading…</p> :
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Users" value={d.stats.totalUsers} Icon={Users} />
        <StatCard label="Vendors" value={d.stats.totalVendors} Icon={UtensilsCrossed} />
        <StatCard label="Customers" value={d.stats.totalCustomers} Icon={Users} />
        <StatCard label="Menu Items" value={d.stats.totalItems} Icon={UtensilsCrossed} />
        <StatCard label="Pending Items" value={d.stats.pendingItems} Icon={Clock3} />
        <StatCard label="Transactions" value={d.stats.totalTransactions} Icon={Receipt} />
      </div>}
  </DashboardShell>;
}
