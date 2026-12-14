"use client";
// Receives the already-resolved plain id string from the Server Component
// wrapper (page.js), which awaits the Next.js 16 params Promise exactly once.
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Crown, MapPin } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { apiFetch } from "@/app/lib/api";
import { inputCls } from "@/app/components/DashboardShell";
import { toast } from "@/app/components/Toaster";

export default function MenuItemClient({ id }) {
  // Cache Components: params access must sit inside a Suspense boundary.
  return <Suspense fallback={<div className="py-24 text-center text-sm text-[var(--color-text-muted)]">Loading pizza…</div>}><MenuItemInner params={params} /></Suspense>;
}

function MenuItemInner({ params }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [item, setItem] = useState(null); const [error, setError] = useState(""); const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(""); const [address, setAddress] = useState(""); const [message, setMessage] = useState("");
  const [placing, setPlacing] = useState(false); const [placed, setPlaced] = useState(false);

  useEffect(() => { if (!authLoading && !user) router.replace(`/login?redirect=/menu/${id}`); }, [authLoading, user, router, id]);
  useEffect(() => {
    if (!id) return;
    apiFetch(`/api/menu-items/${encodeURIComponent(id)}`, { auth: !!user })
      .then(d => setItem(d.item)).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [id, user?.id]);

  async function placeOrder(e) {
    e.preventDefault(); setPlacing(true);
    try {
      await apiFetch("/api/orders", { method: "POST", body: JSON.stringify({ itemId: id, deliveryDate: date, deliveryAddress: address, message }) });
      setPlaced(true); toast("Order placed! The restaurant will confirm shortly.");
    } catch (err) { toast(err.message, "error"); } finally { setPlacing(false); }
  }

  if (loading || authLoading) return <div className="py-24 text-center text-sm text-[var(--color-text-muted)]">Loading pizza…</div>;
  if (error || !item) return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><h1 className="font-heading text-3xl font-bold">Item not available</h1><p className="mt-3 text-[var(--color-text-muted)]">{error || "This menu item was not found, is pending review, or is currently inactive."}</p><Link href="/menu" className="mt-6 inline-block font-semibold text-[var(--color-primary)] underline">Back to Browse Menu</Link></div>;

  const canOrder = user?.role === "customer";
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/menu" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)]"><ArrowLeft className="h-4 w-4" /> Back to Browse Menu</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-cream-soft)]">
          {item.image ? <Image src={item.image} alt={item.itemName} fill priority sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-7xl">🍕</div>}
          {item.vendorPremium ? <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-[var(--color-accent)] px-3 py-1 text-xs font-bold"><Crown className="h-3.5 w-3.5" /> Premium Vendor</span> : null}
        </div>
        <div>
          <span className="rounded-full bg-[var(--color-primary)]/10 px-3 py-1 text-xs font-bold text-[var(--color-primary)]">{item.category}</span>
          <h1 className="mt-3 font-heading text-3xl font-bold sm:text-4xl">{item.itemName}</h1>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[var(--color-text-muted)]"><MapPin className="h-4 w-4" />{item.location} · by <strong className="text-[var(--color-text)]">{item.vendorName}</strong></p>
          <p className="mt-5 leading-relaxed text-[var(--color-text-muted)]">{item.description}</p>
          <p className="mt-5 font-heading text-3xl font-bold text-[var(--color-primary)]">${Number(item.price).toFixed(2)}</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">Status: {item.status} · {item.isActive ? "Available" : "Inactive"}</p>

          {placed ? <div className="mt-7 rounded-2xl border border-green-200 bg-green-50 p-5 text-green-800"><p className="font-bold">Order placed successfully!</p><p className="mt-1 text-sm">Track it anytime in your dashboard.</p><Link href="/dashboard/customer/orders" className="mt-3 inline-block rounded-full bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-white">View My Orders</Link></div>
            : canOrder ? (
              <form onSubmit={placeOrder} className="mt-7 space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                <h2 className="font-heading text-lg font-bold">Place your order</h2>
                <div><label className="mb-1.5 block text-sm font-medium" htmlFor="dd">Delivery Date</label><input id="dd" type="date" required min={new Date().toISOString().slice(0, 10)} className={inputCls} value={date} onChange={e => setDate(e.target.value)} /></div>
                <div><label className="mb-1.5 block text-sm font-medium" htmlFor="da">Delivery Address</label><input id="da" required className={inputCls} placeholder="House, road, area…" value={address} onChange={e => setAddress(e.target.value)} /></div>
                <div><label className="mb-1.5 block text-sm font-medium" htmlFor="dm">Additional Message (optional)</label><textarea id="dm" rows={3} className={inputCls} placeholder="Extra cheese, less spicy…" value={message} onChange={e => setMessage(e.target.value)} /></div>
                <button type="submit" disabled={placing} className="w-full rounded-full bg-[var(--color-primary)] py-3 text-sm font-bold text-white disabled:opacity-50">{placing ? "Placing order…" : "Place Order"}</button>
                <p className="text-center text-xs text-[var(--color-text-muted)]">No online payment for food orders — pay the restaurant on delivery.</p>
              </form>
            ) : (
              <p className="mt-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-cream-soft)] p-5 text-sm">Only customers can place orders. {user?.role === "vendor" ? "You are signed in as a vendor." : user?.role === "admin" ? "You are signed in as an admin." : ""} <Link href={user?.role === "vendor" ? "/dashboard/vendor" : user?.role === "admin" ? "/dashboard/admin" : "/dashboard/customer"} className="font-bold text-[var(--color-primary)] underline">Go to your dashboard</Link></p>
            )}
        </div>
      </div>
    </div>
  );
}
