"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, Crown, UtensilsCrossed } from "lucide-react";
import DashboardShell, { StatCard, BarList } from "@/app/components/DashboardShell";
import { apiFetch } from "@/app/lib/api";
export default function VendorOverview() {
  const [d, setD] = useState(null); const [e, setE] = useState("");
  useEffect(() => { apiFetch("/api/dashboard/vendor").then(setD).catch(x => setE(x.message)); }, []);
  return <DashboardShell role="vendor" title="Vendor Overview">
    {e ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{e}</p> : !d ? <p className="text-sm">Loading…</p> : <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Menu Items" value={d.stats.totalItems} Icon={UtensilsCrossed} />
        <StatCard label="Active Items" value={d.stats.activeItems} Icon={CheckCircle2} />
        <StatCard label="Pending Orders" value={d.stats.pendingOrders} Icon={Clock3} />
        <StatCard label="Accepted Orders" value={d.stats.acceptedOrders} Icon={CheckCircle2} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"><h2 className="mb-4 font-heading text-lg font-bold">Items by Category</h2><BarList data={d.byCategory.map(c => ({ category: c.category, count: c.count }))} labelKey="category" /></div>
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <h2 className="mb-3 flex items-center gap-2 font-heading text-lg font-bold"><Crown className="h-5 w-5 text-[var(--color-accent)]" /> Subscription</h2>
          <p className="capitalize text-2xl font-bold">{d.plan} Plan</p>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">{d.plan === "premium" ? "Unlimited active menu items + featured placement." : "Up to 3 active menu items. Upgrade for unlimited."}</p>
          {d.subscriptionExpiresAt ? <p className="mt-2 text-sm">Expires {new Date(d.subscriptionExpiresAt).toLocaleDateString()}</p> : null}
          {d.plan !== "premium" ? <a href="/dashboard/vendor/subscription" className="mt-4 inline-block rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white">Upgrade to Premium</a> : null}
        </div>
      </div>
    </>}
  </DashboardShell>;
}
