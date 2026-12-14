"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import DashboardShell, { inputCls } from "@/app/components/DashboardShell";
import { apiFetch, CATEGORIES, uploadImage } from "@/app/lib/api";
import { toast } from "@/app/components/Toaster";
export default function AddMenuItem() {
  const router = useRouter();
  const [f, setF] = useState({ itemName: "", category: CATEGORIES[0], description: "", price: "", location: "" });
  const [file, setFile] = useState(null); const [preview, setPreview] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }));
  function onFile(e) { const fl = e.target.files?.[0]; if (!fl) return; if (!["image/jpeg", "image/png", "image/webp"].includes(fl.type)) { setErr("Only JPG, PNG or WebP images are allowed."); return; } if (fl.size > 5 * 1024 * 1024) { setErr("Image must be smaller than 5 MB."); return; } setErr(""); setFile(fl); setPreview(URL.createObjectURL(fl)); }
  async function submit(e) {
    e.preventDefault(); if (!file) { setErr("A menu item image is required — please upload one."); return; }
    setBusy(true); setErr("");
    try {
      const url = await uploadImage(file);
      await apiFetch("/api/menu-items", { method: "POST", body: JSON.stringify({ ...f, price: Number(f.price), images: [url] }) });
      toast("Menu item submitted — pending admin approval"); router.push("/dashboard/vendor/menu-items");
    } catch (x) { setErr(x.message); toast(x.message, "error"); } finally { setBusy(false); }
  }
  return <DashboardShell role="vendor" title="Add Menu Item">
    <form onSubmit={submit} className="max-w-2xl space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
      {err ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p> : null}
      <div><label className="mb-1.5 block text-sm font-medium">Item Image * <span className="text-xs font-normal text-[var(--color-text-muted)]">(required, uploaded to ImgBB via server)</span></label>
        <div className="flex flex-wrap items-center gap-4">
          {preview ? <img src={preview} alt="Preview" className="h-28 w-40 rounded-xl object-cover" /> : <span className="flex h-28 w-40 items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-cream-soft)] text-3xl">🍕</span>}
          <label className="cursor-pointer rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-sm font-semibold">{file ? "Change image" : "Upload image"}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onFile} /></label>
        </div>{file ? <p className="mt-1 text-xs text-[var(--color-text-muted)]">{file.name}</p> : null}</div>
      <div><label className="mb-1.5 block text-sm font-medium">Item Name *</label><input required className={inputCls} value={f.itemName} onChange={set("itemName")} placeholder="e.g. Pepperoni Blast" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="mb-1.5 block text-sm font-medium">Category *</label><select className={inputCls} value={f.category} onChange={set("category")}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
        <div><label className="mb-1.5 block text-sm font-medium">Price ($) *</label><input required type="number" step="0.01" min="0.01" className={inputCls} value={f.price} onChange={set("price")} placeholder="12.99" /></div>
      </div>
      <div><label className="mb-1.5 block text-sm font-medium">Location (area / city) *</label><input required className={inputCls} value={f.location} onChange={set("location")} placeholder="e.g. Dhanmondi, Dhaka" /></div>
      <div><label className="mb-1.5 block text-sm font-medium">Description *</label><textarea required rows={4} className={inputCls} value={f.description} onChange={set("description")} placeholder="Tell customers what makes it special…" /></div>
      <button type="submit" disabled={busy} className="rounded-full bg-[var(--color-primary)] px-7 py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? "Publishing…" : "Submit for Approval"}</button>
      <p className="text-xs text-[var(--color-text-muted)]">New items stay <strong>Pending</strong> until an admin approves them. Free plan: max 3 active items.</p>
    </form>
  </DashboardShell>;
}
