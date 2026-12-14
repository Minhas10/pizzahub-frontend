"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Crown, Loader2 } from "lucide-react";
import DashboardShell from "@/app/components/DashboardShell";
import { apiFetch } from "@/app/lib/api";
import { toast } from "@/app/components/Toaster";
import { useAuth } from "@/app/context/AuthContext";

function SubscriptionInner() {
  const sp = useSearchParams(); const { refreshUser } = useAuth();
  const [sub, setSub] = useState(null); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(""); const [verifying, setVerifying] = useState(() => !!sp.get("session_id"));
  const load = useCallback(() => apiFetch("/api/stripe/subscription-status").then(setSub).catch(e => setSub({ error: e.message })), []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const sid = sp.get("session_id"); if (!sid) return;
    apiFetch("/api/stripe/verify-payment", { method: "POST", body: JSON.stringify({ sessionId: sid }) })
      .then(async d => { setMsg(`Premium verified and activated! ${d.subscriptionExpiresAt ? "Valid until " + new Date(d.subscriptionExpiresAt).toLocaleDateString() : ""}`); await refreshUser(); load(); window.history.replaceState({}, "", "/dashboard/vendor/subscription"); })
      .catch(e => setMsg(`Verification: ${e.message} — you can retry safely.`))
      .finally(() => setVerifying(false));
  }, [sp, load, refreshUser]);
  async function upgrade() {
    setBusy(true);
    try { const d = await apiFetch("/api/stripe/create-checkout-session", { method: "POST" }); if (d.url) window.location.href = d.url; else throw new Error("No checkout URL returned"); }
    catch (e) { toast(e.message, "error"); setBusy(false); }
  }
  async function cancel() {
    if (!confirm("Cancel Premium at the end of the current billing period?")) return;
    setBusy(true);
    try { const d = await apiFetch("/api/stripe/cancel-subscription", { method: "POST" }); toast("Cancellation scheduled — Premium stays active until period end"); setSub(s => ({ ...s, ...d })); await refreshUser(); }
    catch (e) { toast(e.message, "error"); } finally { setBusy(false); }
  }
  const premium = sub?.plan === "premium";
  return <DashboardShell role="vendor" title="Subscription">
    {verifying ? <div className="mb-5 flex items-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm font-semibold"><Loader2 className="h-5 w-5 animate-spin" /> Verifying your payment directly with Stripe…</div> : null}
    {msg ? <p className="mb-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-cream-soft)] p-5 text-sm font-semibold">{msg}</p> : null}
    <div className="grid gap-6 lg:grid-cols-2">
      <div className={`rounded-2xl border p-6 ${!premium ? "border-[var(--color-primary)] bg-[var(--color-surface)] ring-2 ring-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-[var(--color-surface)]"}`}>
        <h2 className="font-heading text-xl font-bold">Free</h2><p className="mt-1 font-heading text-3xl font-bold">$0</p>
        <ul className="mt-4 space-y-2 text-sm text-[var(--color-text-muted)]"><li>✓ Maximum 3 active menu items</li><li>✓ Basic Vendor Dashboard</li><li>✓ Order management</li></ul>
        {!premium ? <p className="mt-5 inline-flex rounded-full bg-[var(--color-cream-soft)] px-4 py-2 text-sm font-bold">Current Plan</p> : null}
      </div>
      <div className={`rounded-2xl border p-6 ${premium ? "border-[var(--color-accent)] bg-[var(--color-surface)] ring-2 ring-[var(--color-accent)]/30" : "border-[var(--color-border)] bg-[var(--color-surface)]"}`}>
        <h2 className="flex items-center gap-2 font-heading text-xl font-bold"><Crown className="h-5 w-5 text-[var(--color-accent)]" /> Premium</h2><p className="mt-1 font-heading text-3xl font-bold">Subscription</p>
        <ul className="mt-4 space-y-2 text-sm text-[var(--color-text-muted)]"><li>✓ Unlimited active menu items</li><li>✓ Premium Vendor badge</li><li>✓ Featured homepage placement</li><li>✓ All Free features</li></ul>
        {premium ? <>
          <p className="mt-5 text-sm font-semibold text-green-700">Premium active{sub?.subscriptionExpiresAt ? ` until ${new Date(sub.subscriptionExpiresAt).toLocaleDateString()}` : ""}{sub?.cancelAtPeriodEnd ? " · cancels at period end" : ""}</p>
          {!sub?.cancelAtPeriodEnd ? <button type="button" disabled={busy} onClick={cancel} className="mt-4 rounded-full border border-red-300 px-5 py-2.5 text-sm font-semibold text-red-600 disabled:opacity-50">Cancel Subscription</button> : null}
        </> : <button type="button" disabled={busy || verifying} onClick={upgrade} className="mt-5 rounded-full bg-[var(--color-primary)] px-6 py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? "Redirecting to Stripe…" : "Upgrade to Premium"}</button>}
      </div>
    </div>
    <p className="mt-4 text-xs text-[var(--color-text-muted)]">Payments are processed by Stripe Checkout (subscription mode). Premium is activated only after our server retrieves and verifies the Checkout Session, Subscription and Invoice directly from Stripe — no webhooks. Status is re-synced from Stripe whenever you open this page.</p>
  </DashboardShell>;
}
export default function SubscriptionPage() { return <Suspense fallback={<div className="py-20 text-center text-sm">Loading subscription…</div>}><SubscriptionInner /></Suspense>; }
