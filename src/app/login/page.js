"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import Section from "@/app/components/ui/section";
import Button from "@/app/components/ui/button";
import GoogleSignInButton from "@/app/components/GoogleSignInButton";
import { useAuth } from "@/app/context/AuthContext";
import { dashboardPathFor } from "@/app/lib/api";
import { inputCls } from "@/app/components/DashboardShell";

const input = `${inputCls}`;
function LoginForm() {
  const router = useRouter(); const sp = useSearchParams();
  const { user, loading, login } = useAuth();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false); const [error, setError] = useState(""); const [ok, setOk] = useState("");
  useEffect(() => { if (!loading && user) router.replace(sp.get("redirect") || dashboardPathFor(user.role)); }, [loading, user, router, sp]);
  async function submit(e) {
    e.preventDefault(); setSubmitting(true); setError("");
    try { const u = await login({ email: email.trim(), password }); setOk("Welcome back to PizzaHub!"); setTimeout(() => router.push(sp.get("redirect") || "/dashboard"), 400); void u; }
    catch (err) { setError(err?.message ?? "Unable to sign in."); setSubmitting(false); }
  }
  return (
    <Section className="relative overflow-hidden">
      <div className="relative z-10 mx-auto max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-lg sm:p-8">
        <div className="mb-6 space-y-2 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/12 text-[var(--color-primary)]"><LogIn className="h-5 w-5" /></span>
          <h1 className="font-heading text-3xl font-bold">Welcome back</h1>
          <p className="text-sm text-[var(--color-text-muted)]">Sign in to order pizza, manage your restaurant, or administer PizzaHub.</p>
        </div>
        {error ? <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        {ok ? <div role="status" className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{ok}</div> : null}
        <GoogleSignInButton label="Sign in with Google" callbackURL="/dashboard" onError={setError} disabled={submitting} />
        <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 border-t border-dashed border-[var(--color-border)]" /><span className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">or with email</span><span className="h-px flex-1 border-t border-dashed border-[var(--color-border)]" /></div>
        <form onSubmit={submit} className="space-y-4">
          <div><label className="mb-1.5 block text-sm font-medium" htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required className={input} placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} /></div>
          <div><label className="mb-1.5 block text-sm font-medium" htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" required className={input} placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} /></div>
          <Button type="submit" disabled={submitting} className="mt-2 w-full">{submitting ? "Signing in…" : "Sign In"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-[var(--color-text-muted)]">Don&apos;t have an account? <Link href="/signup" className="font-semibold text-[var(--color-primary)] underline">Sign up</Link></p>
      </div>
    </Section>
  );
}
export default function LoginPage() { return <Suspense fallback={<Section><p className="text-center text-sm">Loading…</p></Section>}><LoginForm /></Suspense>; }
