"use client";
import { useState } from "react";
import { useAuth } from "@/app/context/AuthContext";
import { apiFetch, uploadImage, CATEGORIES } from "@/app/lib/api";
import { inputCls } from "./DashboardShell";
import { toast } from "./Toaster";

export default function ProfileSettings() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", businessName: user?.businessName || "", restaurantLocation: user?.restaurantLocation || "", phone: user?.phone || "", image: user?.image || "" });
  const [busy, setBusy] = useState(false); const [imgBusy, setImgBusy] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  async function onImage(e) {
    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setImgBusy(true);
    try { const url = await uploadImage(f).catch(async () => { const csv = await uploadImage(f); return csv; }); setForm(p => ({ ...p, image: url })); toast("Profile image uploaded — save to apply"); }
    catch (err) { toast(err.message, "error"); } finally { setImgBusy(false); }
  }
  async function save(e) {
    e.preventDefault(); setBusy(true);
    try { await apiFetch("/api/me/profile", { method: "PATCH", body: JSON.stringify(form) }); await refreshUser(); toast("Profile updated"); }
    catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={save} className="max-w-xl space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
      <p className="text-sm text-[var(--color-text-muted)]">Role: <strong className="capitalize">{user?.role}</strong>{user?.role === "vendor" ? ` · Plan: ${user?.subscriptionPlan}` : ""} (role &amp; plan cannot be changed here)</p>
      <div className="flex items-center gap-4">
        {form.image ? <img src={form.image} alt="" className="h-16 w-16 rounded-full object-cover" /> : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-primary)]/15 text-xl font-bold text-[var(--color-primary)]">{(form.name || user?.email || "P")[0].toUpperCase()}</span>}
        <label className="cursor-pointer rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-sm font-semibold">{imgBusy ? "Uploading…" : "Upload profile image (optional)"}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onImage} /></label>
      </div>
      <div><label className="mb-1.5 block text-sm font-medium">Full Name</label><input className={inputCls} value={form.name} onChange={set("name")} required /></div>
      {user?.role === "vendor" ? <>
        <div><label className="mb-1.5 block text-sm font-medium">Restaurant / Business Name</label><input className={inputCls} value={form.businessName} onChange={set("businessName")} placeholder="e.g. Slice House Dhaka" /></div>
        <div><label className="mb-1.5 block text-sm font-medium">Restaurant Location</label><input className={inputCls} value={form.restaurantLocation} onChange={set("restaurantLocation")} placeholder="Area / city" /></div>
      </> : null}
      <div><label className="mb-1.5 block text-sm font-medium">Phone</label><input className={inputCls} value={form.phone} onChange={set("phone")} /></div>
      <button type="submit" disabled={busy} className="rounded-full bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--color-cream)] disabled:opacity-50">{busy ? "Saving…" : "Save Profile"}</button>
    </form>
  );
}
