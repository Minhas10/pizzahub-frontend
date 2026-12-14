import Image from "next/image";
import Link from "next/link";
import { MapPin, Crown } from "lucide-react";

export default function MenuCard({ item }) {
  const img = item.image || item.images?.[0] || "";
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm transition hover:shadow-lg">
      <div className="relative aspect-[4/3] shrink-0 bg-[var(--color-cream-soft)]">
        {img ? <Image src={img} alt={item.itemName} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-5xl">🍕</div>}
        {item.vendorPremium ? <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[var(--color-accent)] px-2.5 py-1 text-xs font-bold text-[var(--color-text)]"><Crown className="h-3.5 w-3.5" /> Premium</span> : null}
        <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white">${Number(item.price).toFixed(2)}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-[var(--color-primary)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">{item.category}</span>
          <span className="inline-flex items-center gap-1 text-xs text-[var(--color-text-muted)]"><MapPin className="h-3.5 w-3.5" />{item.location}</span>
        </div>
        <h3 className="font-heading text-lg font-bold leading-snug">{item.itemName}</h3>
        <p className="line-clamp-2 text-sm text-[var(--color-text-muted)]">{item.description}</p>
        <p className="text-xs font-medium text-[var(--color-text-muted)]">by {item.vendorName}</p>
        <Link href={`/menu/${item.id}`} className="mt-auto inline-flex items-center justify-center rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--color-cream)] transition hover:bg-[var(--color-primary-dark)]">View Details</Link>
      </div>
    </article>
  );
}
