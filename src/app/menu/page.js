"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import MenuCard from "@/app/components/MenuCard";
import { apiFetch, CATEGORIES } from "@/app/lib/api";
import { inputCls } from "@/app/components/DashboardShell";

function Browse() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const debounce = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const q = new URLSearchParams({ page: String(page), limit: "12" });
    if (search.trim()) q.set("search", search.trim());
    if (category) q.set("category", category);
    if (location.trim()) q.set("location", location.trim());
    if (sort === "price-asc") { q.set("sortBy", "price"); q.set("order", "asc"); }
    if (sort === "price-desc") { q.set("sortBy", "price"); q.set("order", "desc"); }
    apiFetch(`/api/menu-items?${q}`, { auth: false })
      .then(d => { if (!cancelled) { setData(d); setError(""); } })
      .catch(e => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [search, category, location, sort, page]);

  // Loading state is raised from user-action handlers (not the effect).
  const onSearch = (v) => { setLoading(true); setSearch(v); setPage(1); };
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold sm:text-4xl">Browse Menu</h1>
      <p className="mt-2 text-[var(--color-text-muted)]">Approved, active items only — search and filter powered by the live database.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" /><input aria-label="Search by name" className={`${inputCls} pl-9`} placeholder="Search pizza…" value={search} onChange={e => { clearTimeout(debounce.current); debounce.current = setTimeout(() => onSearch(e.target.value), 350); }} /></label>
        <select aria-label="Filter by category" className={inputCls} value={category} onChange={e => { setLoading(true); setCategory(e.target.value); setPage(1); }}><option value="">All Categories</option>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select>
        <input aria-label="Filter by location" className={inputCls} placeholder="Location (e.g. Dhaka)" value={location} onChange={e => { setLoading(true); setLocation(e.target.value); setPage(1); }} />
        <select aria-label="Sort by price" className={inputCls} value={sort} onChange={e => { setLoading(true); setSort(e.target.value); setPage(1); }}><option value="">Sort: Featured</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option></select>
      </div>
      {loading ? <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0,1,2,3,4,5].map(i => <div key={i} className="h-80 animate-pulse rounded-2xl bg-[var(--color-cream-soft)]" />)}</div>
        : error ? <p role="alert" className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</p>
        : !data?.items?.length ? <div className="mt-10 rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-12 text-center"><p className="font-heading text-xl font-bold">No pizzas matched your search</p><p className="mt-2 text-sm text-[var(--color-text-muted)]">Try a different name, category or location.</p></div>
        : <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.items.map(it => <MenuCard key={it.id} item={it} />)}</div>
          {data.pages > 1 ? <div className="mt-10 flex items-center justify-center gap-3"><button type="button" disabled={page <= 1} onClick={() => { setLoading(true); setPage(p => p - 1); }} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2 text-sm font-semibold disabled:opacity-40">Previous</button><span className="text-sm">Page {data.page} of {data.pages}</span><button type="button" disabled={page >= data.pages} onClick={() => { setLoading(true); setPage(p => p + 1); }} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2 text-sm font-semibold disabled:opacity-40">Next</button></div> : null}
        </>}
    </div>
  );
}
export default function BrowsePage() { return <Suspense fallback={<div className="py-20 text-center text-sm">Loading menu…</div>}><Browse /></Suspense>; }
