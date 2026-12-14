"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LayoutDashboard, UtensilsCrossed, PlusCircle, ShoppingBag, Crown, Settings, Users, ListOrdered, Receipt, LogOut, Menu } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { useState } from "react";

const NAV = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", Icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/customer/orders", Icon: ShoppingBag },
    { label: "Profile Settings", href: "/dashboard/customer/settings", Icon: Settings },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard/vendor", Icon: LayoutDashboard },
    { label: "My Menu Items", href: "/dashboard/vendor/menu-items", Icon: UtensilsCrossed },
    { label: "Add Menu Item", href: "/dashboard/vendor/add", Icon: PlusCircle },
    { label: "Customer Orders", href: "/dashboard/vendor/orders", Icon: ShoppingBag },
    { label: "Subscription", href: "/dashboard/vendor/subscription", Icon: Crown },
    { label: "Profile Settings", href: "/dashboard/vendor/settings", Icon: Settings },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", Icon: LayoutDashboard },
    { label: "Manage Users", href: "/dashboard/admin/users", Icon: Users },
    { label: "Manage Menu Items", href: "/dashboard/admin/menu-items", Icon: ListOrdered },
    { label: "Transactions", href: "/dashboard/admin/transactions", Icon: Receipt },
    { label: "Profile Settings", href: "/dashboard/admin/settings", Icon: Settings },
  ],
};

export default function DashboardShell({ role, title, children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter(); const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (user.role !== role) router.replace(user.role === "admin" ? "/dashboard/admin" : user.role === "vendor" ? "/dashboard/vendor" : "/dashboard/customer");
  }, [loading, user, role, router]);
  if (loading || !user || user.role !== role) return <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm text-[var(--color-text-muted)]">Checking access…</div>;
  const links = NAV[role] || NAV.customer;
  const sidebar = (
    <div className="flex h-full flex-col gap-1 p-4">
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-[var(--color-cream-soft)] p-3">
        {user.photoURL ? <img src={user.photoURL} alt="" className="h-11 w-11 rounded-full object-cover" /> : <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-primary)] font-bold text-[var(--color-cream)]">{(user.displayName || "P").slice(0, 1).toUpperCase()}</span>}
        <div className="min-w-0"><p className="truncate text-sm font-bold">{user.businessName || user.displayName}</p><p className="truncate text-xs text-[var(--color-text-muted)]">{user.email}</p><p className="text-xs font-semibold capitalize text-[var(--color-primary)]">{user.role}{user.subscriptionPlan === "premium" ? " · Premium 👑" : ""}</p></div>
      </div>
      {links.map(({ label, href, Icon }) => {
        const active = pathname === href;
        return <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${active ? "bg-[var(--color-primary)] text-[var(--color-cream)]" : "hover:bg-[var(--color-cream-soft)]"}`}><Icon className="h-4.5 w-4.5 shrink-0" />{label}</Link>;
      })}
      <button type="button" onClick={() => logout()} className="mt-auto flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut className="h-4.5 w-4.5" />Logout</button>
    </div>
  );
  return (
    <div className="mx-auto flex max-w-7xl gap-0 px-0 sm:px-4 lg:px-6 lg:py-6">
      <aside className="sticky top-[68px] hidden h-[calc(100vh-68px)] w-72 shrink-0 border-r border-[var(--color-border)] lg:block">{sidebar}</aside>
      {mobileOpen ? <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)}><aside className="h-full w-72 bg-[var(--color-surface)]" onClick={e => e.stopPropagation()}>{sidebar}</aside></div> : null}
      <div className="min-w-0 flex-1 px-4 py-6 lg:px-8">
        <div className="mb-6 flex items-center gap-3">
          <button type="button" aria-label="Open dashboard menu" onClick={() => setMobileOpen(true)} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 lg:hidden"><Menu className="h-5 w-5" /></button>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">{title}</h1>
        </div>
        {children}
      </div>
    </div>
  );
}
export function StatCard({ label, value, Icon }) {
  return <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-medium text-[var(--color-text-muted)]">{label}</p>{Icon ? <span className="rounded-full bg-[var(--color-primary)]/12 p-2 text-[var(--color-primary)]"><Icon className="h-4 w-4" /></span> : null}</div><p className="mt-2 font-heading text-3xl font-bold">{value ?? "—"}</p></div>;
}
export const inputCls = "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20";
export function BarList({ data, labelKey, color = "bg-[var(--color-primary)]" }) {
  const max = Math.max(1, ...data.map(d => d.count || 0));
  return <div className="space-y-3">{data.map(d => <div key={d[labelKey]}><div className="mb-1 flex justify-between text-xs font-medium"><span>{d[labelKey]}</span><span>{d.count}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-[var(--color-cream-soft)]"><div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${(d.count / max) * 100}%` }} /></div></div>)}</div>;
}
