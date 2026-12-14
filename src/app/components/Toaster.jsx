"use client";
import { useEffect, useState } from "react";
export function toast(msg, type = "success") { window.dispatchEvent(new CustomEvent("pizzahub-toast", { detail: { msg, type, id: Date.now() } })); }
export default function Toaster() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const h = (e) => { setItems(p => [...p.slice(-3), e.detail]); setTimeout(() => setItems(p => p.filter(x => x.id !== e.detail.id)), 4000); };
    window.addEventListener("pizzahub-toast", h); return () => window.removeEventListener("pizzahub-toast", h);
  }, []);
  return <div className="fixed bottom-4 right-4 z-[100] space-y-2">{items.map(t => <div key={t.id} role="status" className={`rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ${t.type === "error" ? "bg-red-600 text-white" : "bg-[var(--color-secondary)] text-[var(--color-cream)]"}`}>{t.msg}</div>)}</div>;
}
