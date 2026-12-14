"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, UserPlus, X } from "lucide-react";
import Section from "@/app/components/ui/section";
import Button from "@/app/components/ui/button";
import GoogleSignInButton from "@/app/components/GoogleSignInButton";
import { useAuth } from "@/app/context/AuthContext";
import { dashboardPathFor } from "@/app/lib/api";
import { inputCls } from "@/app/components/DashboardShell";

function compress(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose a valid image file."));
    if (file.size > 5 * 1024 * 1024) return reject(new Error("Image must be smaller than 5 MB."));
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => { try { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); const s = Math.min(img.width, img.height); x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 128, 128); resolve(c.toDataURL("image/jpeg", 0.75)); } catch { reject(new Error("Could not process that image.")); } finally { URL.revokeObjectURL(url); } };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not load that image.")); };
    img.src = url;
  });
}

export default function SignupPage() {
  const router = useRouter(); const { user, loading, signUp } = useAuth(); const fileRef = useRef(null);
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer"); const [image, setImage] = useState(""); const [imgErr, setImgErr] = useState("");
  const [error, setError] = useState(""); const [ok, setOk] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { if (!loading && user) router.replace(dashboardPathFor(user.role)); }, [loading, user, router]);
  const rules = [
    { label: "At least one uppercase letter (A-Z)", met: /[A-Z]/.test(password) },
    { label: "At least one lowercase letter (a-z)", met: /[a-z]/.test(password) },
    { label: "Minimum 6 characters", met: password.length >= 6 },
  ];
  async function onFile(e) { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setImgErr(""); try { setImage(await compress(f)); } catch (err) { setImgErr(err.message); } }
  async function submit(e) {
    e.preventDefault(); setError(""); if (busy) return;
    if (rules.some(r => !r.met)) { setError("Password must have an uppercase letter, a lowercase letter, and at least 6 characters."); return; }
    setBusy(true);
    try { await signUp({ name: name.trim(), email: email.trim(), password, image: image || undefined, role }); setOk("Account created — welcome to PizzaHub!"); setTimeout(() => router.push("/dashboard"), 500); }
    catch (err) { setError(err?.message ?? "Unable to sign up."); setBusy(false); }
  }
  return (
    <Section className="relative overflow-hidden">
      <div className="relative z-10 mx-auto max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-lg sm:p-8">
        <div className="mb-6 space-y-2 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/12 text-[var(--color-primary)]"><UserPlus className="h-5 w-5" /></span>
          <h1 className="font-heading text-3xl font-bold">Join PizzaHub</h1>
          <p className="text-sm text-[var(--color-text-muted)]">Create a customer account to order, or a vendor account to sell your pizza.</p>
        </div>
        {error ? <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        {ok ? <div role="status" className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{ok}</div> : null}
        <GoogleSignInButton label="Sign up with Google" callbackURL="/dashboard" onError={setError} disabled={busy} />
        <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 border-t border-dashed border-[var(--color-border)]" /><span className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">or with email</span><span className="h-px flex-1 border-t border-dashed border-[var(--color-border)]" /></div>
        <form onSubmit={submit} className="space-y-4">
          <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg)]/60 p-4">
            <div className="flex items-center justify-between"><span className="text-sm font-medium">Profile Picture <span className="text-xs text-[var(--color-text-muted)]">(optional)</span></span>{image ? <button type="button" onClick={() => setImage("")} className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"><X className="h-3.5 w-3.5" /> Remove</button> : null}</div>
            <div className="mt-3 flex items-center gap-4">
              <button type="button" onClick={() => fileRef.current?.click()} aria-label="Choose profile picture" className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--color-border)] bg-[var(--color-surface)]">{image ? <img src={image} alt="Preview" className="h-full w-full object-cover" /> : <Camera className="h-5 w-5 text-[var(--color-text-muted)]" />}</button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
              <p className="text-xs text-[var(--color-text-muted)]">You may skip this entirely.</p>
            </div>
            {imgErr ? <p className="mt-2 text-xs font-medium text-red-600">{imgErr}</p> : null}
          </div>
          <div><label className="mb-1.5 block text-sm font-medium" htmlFor="name">Full Name</label><input id="name" required autoComplete="name" className={inputCls} placeholder="Your name" value={name} onChange={e => setName(e.target.value)} /></div>
          <div><label className="mb-1.5 block text-sm font-medium" htmlFor="role">Account Role</label>
            <select id="role" className={inputCls} value={role} onChange={e => setRole(e.target.value)}>
              <option value="customer">Customer</option><option value="vendor">Vendor (Restaurant Owner)</option>
            </select><p className="mt-1 text-xs text-[var(--color-text-muted)]">Admin accounts are assigned by PizzaHub staff only.</p></div>
          <div><label className="mb-1.5 block text-sm font-medium" htmlFor="email">Email</label><input id="email" type="email" required autoComplete="email" className={inputCls} placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} /></div>
          <div><label className="mb-1.5 block text-sm font-medium" htmlFor="password">Password</label>
            <ul className="mb-2 space-y-1 text-xs text-[var(--color-text-muted)]">{rules.map(r => <li key={r.label} className={`flex items-center gap-1.5 ${password && r.met ? "text-green-600" : ""}`}><Check className={`h-3.5 w-3.5 ${password && r.met ? "opacity-100" : "opacity-30"}`} />{r.label}</li>)}</ul>
            <input id="password" type="password" required minLength={6} autoComplete="new-password" className={inputCls} placeholder="At least 6 characters" value={password} onChange={e => setPassword(e.target.value)} /></div>
          <Button type="submit" disabled={busy} className="mt-2 w-full">{busy ? "Creating account…" : "Create Account"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-[var(--color-text-muted)]">Already have an account? <Link href="/login" className="font-semibold text-[var(--color-primary)] underline">Sign In</Link></p>
      </div>
    </Section>
  );
}
