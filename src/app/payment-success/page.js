"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
export default function PaymentSuccess() {
  return <Suspense fallback={<div className="py-24 text-center text-sm">Loading…</div>}><Inner /></Suspense>;
}
function Inner() {
  const sp = useSearchParams(); const sid = sp.get("session_id") || "";
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <span className="text-6xl" aria-hidden>🎉</span>
      <h1 className="mt-4 font-heading text-3xl font-bold">Payment received — verifying…</h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">Our server is retrieving your Checkout Session, Subscription and Invoice directly from Stripe to activate Premium. You will be redirected to your subscription page, where verification finishes automatically.</p>
      <Link href={`/dashboard/vendor/subscription?session_id=${encodeURIComponent(sid)}`} className="mt-7 inline-block rounded-full bg-[var(--color-primary)] px-7 py-3 text-sm font-bold text-white">Continue to Subscription</Link>
    </div>
  );
}
