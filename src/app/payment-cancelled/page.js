import Link from "next/link";
export default function PaymentCancelled() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <span className="text-6xl" aria-hidden>🍕</span>
      <h1 className="mt-4 font-heading text-3xl font-bold">Checkout cancelled</h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">You cancelled the Stripe checkout, so Premium was <strong>not</strong> activated and nothing was charged. Your Free plan (up to 3 active menu items) is still in place.</p>
      <Link href="/dashboard/vendor/subscription" className="mt-7 inline-block rounded-full bg-[var(--color-primary)] px-7 py-3 text-sm font-bold text-white">Back to Subscription</Link>
    </div>
  );
}
