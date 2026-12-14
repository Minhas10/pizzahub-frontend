import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bike, ChefHat, Clock3, ShieldCheck, Sparkles, Star } from "lucide-react";
import Section from "./components/ui/section";
import Button from "./components/ui/button";
import MenuCard from "./components/MenuCard";
import Reveal from "./components/Reveal";
import { CATEGORIES, SERVER_URL } from "./lib/api";

const CAT_ICONS = { "Classic Pizzas": "🍕", "Vegetarian Pizzas": "🌿", "Meat Lovers": "🥓", "Specialty / Gourmet Pizzas": "👨‍🍳", "Sides & Appetizers": "🍟", "Beverages & Desserts": "🥤" };

async function featured() {
  try {
    const r = await fetch(`${SERVER_URL}/api/menu-items/featured?limit=6`, { cache: "no-store" });
    if (!r.ok) return [];
    return (await r.json()).items ?? [];
  } catch { return []; }
}
async function FeaturedGrid() {
  await connection();
  const items = await featured();
  if (!items.length) return <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center"><p className="font-heading text-xl font-bold">No featured pizzas yet</p><p className="mt-2 text-sm text-[var(--color-text-muted)]">Approved menu items from Premium vendors will appear here once restaurants publish them.</p><Link href="/menu" className="mt-4 inline-block font-semibold text-[var(--color-primary)] underline">Browse the menu →</Link></div>;
  return <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.map((it, i) => <Reveal key={it.id} delay={(i % 3) * 0.08}><MenuCard item={it} /></Reveal>)}</div>;
}

export default function HomePage() {
  return (
    <div>
      <Section className="relative overflow-hidden bg-[var(--color-secondary)] text-[var(--color-cream)]">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[var(--color-primary)]/40 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute right-0 top-1/3 h-72 w-72 rounded-full bg-[var(--color-accent)]/25 blur-3xl" />
        <div className="relative z-10 grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-cream)]/25 bg-[var(--color-cream)]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em]"><Sparkles className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Pizza Ordering &amp; Delivery</span>
            <h1 className="mt-5 font-heading text-4xl font-bold leading-[1.12] sm:text-5xl lg:text-[3.4rem]">Hot &amp; Fresh Pizza Delivered to Your Door</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--color-cream)]/85 sm:text-lg">Discover approved pizzas, sides and desserts from local restaurants on PizzaHub — search by craving, area or price, and order in minutes.</p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Button href="/menu" size="lg">Explore Pizza Menu <ArrowRight className="h-4 w-4" /></Button>
              <Link href="/signup" className="inline-flex items-center rounded-full border-2 border-[var(--color-cream)]/45 px-7 py-3 text-base font-semibold transition hover:bg-[var(--color-cream)]/10">Join as a Vendor</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-[var(--color-cream)]/85">
              <span className="inline-flex items-center gap-2"><Bike className="h-4 w-4 text-[var(--color-accent)]" /> Fast local delivery</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[var(--color-accent)]" /> Admin-approved menu</span>
              <span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4 text-[var(--color-accent)]" /> Live order status</span>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--color-cream)]/20 shadow-2xl">
              <Image src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80" alt="Fresh wood-fired pizza" fill priority sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
            </div>
          </Reveal>
        </div>
      </Section>

      <Section>
        <Reveal><div className="mb-10 max-w-2xl"><h2 className="font-heading text-3xl font-bold sm:text-4xl">Featured Menu Items</h2><p className="mt-2 text-[var(--color-text-muted)]">Premium-vendor pizzas surface first here, followed by the newest approved items.</p></div></Reveal>
        <Suspense fallback={<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0,1,2].map(i => <div key={i} className="h-80 animate-pulse rounded-2xl bg-[var(--color-cream-soft)]" />)}</div>}><FeaturedGrid /></Suspense>
      </Section>

      <Section className="bg-[var(--color-cream-soft)]/70">
        <Reveal><h2 className="mb-2 font-heading text-3xl font-bold sm:text-4xl">Explore by Category</h2><p className="mb-10 text-[var(--color-text-muted)]">Pick a craving — we will filter the live menu for you.</p></Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c} delay={i * 0.06}>
              <Link href={`/menu?category=${encodeURIComponent(c)}`} className="flex h-full flex-col items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <span className="text-4xl" aria-hidden>{CAT_ICONS[c] || "🍕"}</span><span className="text-sm font-bold leading-snug">{c}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <Reveal><h2 className="mb-2 font-heading text-3xl font-bold sm:text-4xl">Why Choose PizzaHub?</h2><p className="mb-10 max-w-2xl text-[var(--color-text-muted)]">Built for hungry customers, busy restaurants and clear order tracking.</p></Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[{ Icon: ShieldCheck, t: "Approved Menu Only", d: "Every public item is reviewed and approved by a PizzaHub admin before it can be ordered." }, { Icon: Bike, t: "Track Every Order", d: "Pending, accepted, rejected or cancelled — your order status is always visible in your dashboard." }, { Icon: ChefHat, t: "Real Local Restaurants", d: "Each card shows the restaurant behind the pizza, its area and Premium badge where earned." }, { Icon: Star, t: "Search Your Way", d: "Advanced search, category and location filters plus price sorting, powered by live database queries." }].map(({ Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 0.08}><div className="h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm"><span className="inline-flex rounded-full bg-[var(--color-primary)]/12 p-3 text-[var(--color-primary)]"><Icon className="h-5 w-5" /></span><h3 className="mt-4 font-heading text-lg font-bold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">{d}</p></div></Reveal>
          ))}
        </div>
      </Section>

      <Section className="bg-[var(--color-cream-soft)]/60">
        <Reveal><h2 className="mb-10 font-heading text-3xl font-bold sm:text-4xl">How PizzaHub Works</h2></Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {[{ n: "1", t: "Browse & Choose", d: "Explore the public menu, filter by category or area, then open an item to see its restaurant details." }, { n: "2", t: "Order in Seconds", d: "Signed-in customers pick a delivery date and address. No online payment needed for food orders." }, { n: "3", t: "Restaurant Confirms", d: "The vendor accepts or rejects your order, and you follow the live status from your dashboard." }].map((s, i) => (
            <Reveal key={s.n} delay={i * 0.1}><div className="h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-primary)] font-heading text-lg font-bold text-[var(--color-cream)]">{s.n}</span><h3 className="mt-4 font-heading text-lg font-bold">{s.t}</h3><p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">{s.d}</p></div></Reveal>
          ))}
        </div>
      </Section>
    </div>
  );
}
