"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, Pizza, X } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { dashboardPathFor } from "@/app/lib/api";
import ThemeToggle from "./ThemeToggle";

function initials(n, e) { const s = (n || e || "P").trim().split(/\s+/).filter(Boolean); return s.length >= 2 ? `${s[0][0]}${s[1][0]}`.toUpperCase() : (s[0] || "P").slice(0, 2).toUpperCase(); }

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const ref = useRef(null);
  useEffect(() => { const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, []);
  const dash = user ? dashboardPathFor(user.role) : "/login";
  const links = [
    { label: "Home", href: "/" },
    { label: "Browse Menu", href: "/menu" },
    ...(user ? [{ label: "Dashboard", href: dash }] : []),
  ];
  const name = user?.displayName || user?.email || "Member";
  return (
    <header className="sticky top-0 z-50 bg-[var(--color-secondary)] text-[var(--color-cream)] shadow-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-heading text-xl font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)]"><Pizza className="h-5 w-5" /></span>
          PizzaHub
        </Link>
        <div className="hidden items-center gap-6 md:flex">
          {links.map(l => <Link key={l.href} href={l.href} className="text-sm font-medium text-[var(--color-cream)]/90 hover:text-[var(--color-cream)] hover:underline hover:underline-offset-4">{l.label}</Link>)}
          <ThemeToggle />
          {!user ? <>
            <Link href="/login" className="text-sm font-semibold hover:underline">Sign In</Link>
            <Link href="/signup" className="rounded-full bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold shadow-sm hover:bg-[var(--color-primary-hover)]">Sign Up</Link>
          </> : (
            <div className="relative" ref={ref}>
              <button type="button" onClick={() => setOpen(p => !p)} aria-haspopup="menu" aria-expanded={open} className="flex items-center gap-1.5 rounded-full p-0.5 focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]">
                {user.photoURL ? <img src={user.photoURL} alt={name} className="h-9 w-9 rounded-full border-2 border-[var(--color-cream)]/70 object-cover" /> : <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold">{initials(name, user.email)}</span>}
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
              {open ? (
                <div role="menu" className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 text-[var(--color-text)] shadow-xl">
                  <div className="px-3 py-2"><p className="truncate text-sm font-bold">{name}</p><p className="truncate text-xs text-[var(--color-text-muted)]">{user.email} · {user.role}</p></div>
                  <Link href={dash} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-[var(--color-cream-soft)]">Dashboard</Link>
                  <Link href={`${dash.replace(/\/dashboard\/(customer|vendor|admin)$/, "")}/dashboard/${user.role}/settings`} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-[var(--color-cream-soft)]">Profile Settings</Link>
                  <button type="button" onClick={() => { setOpen(false); logout(); }} className="block w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50">Logout</button>
                </div>) : null}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 md:hidden"><ThemeToggle /><button type="button" aria-label="Open menu" onClick={() => setMobile(true)} className="rounded-full border border-[var(--color-cream)]/30 p-2"><Menu className="h-5 w-5" /></button></div>
      </nav>
      {mobile ? (
        <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={() => setMobile(false)}>
          <aside className="absolute right-0 top-0 h-full w-72 bg-[var(--color-secondary)] p-6" onClick={e => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between"><span className="font-heading text-lg font-bold">PizzaHub</span><button type="button" aria-label="Close" onClick={() => setMobile(false)}><X className="h-5 w-5" /></button></div>
            <div className="flex flex-col gap-1">
              {links.map(l => <Link key={l.href} href={l.href} onClick={() => setMobile(false)} className="rounded-xl px-3 py-2.5 font-medium hover:bg-white/10">{l.label}</Link>)}
              {!user ? <><Link href="/login" onClick={() => setMobile(false)} className="rounded-xl px-3 py-2.5 font-medium hover:bg-white/10">Sign In</Link><Link href="/signup" onClick={() => setMobile(false)} className="mt-2 rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-center font-semibold">Sign Up</Link></>
                : <><Link href={`${dash}/settings`} onClick={() => setMobile(false)} className="rounded-xl px-3 py-2.5 font-medium hover:bg-white/10">Profile Settings</Link><button type="button" onClick={() => { setMobile(false); logout(); }} className="rounded-xl px-3 py-2.5 text-left font-medium hover:bg-white/10">Logout</button></>}
            </div>
          </aside>
        </div>) : null}
    </header>
  );
}
