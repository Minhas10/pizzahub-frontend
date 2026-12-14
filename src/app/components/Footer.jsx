import Link from "next/link";
import { Pizza, Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { CATEGORIES } from "@/app/lib/api";

const SOCIALS = [
  { label: "Facebook", href: "https://facebook.com", Icon: FaFacebookF },
  { label: "Instagram", href: "https://instagram.com", Icon: FaInstagram },
  { label: "X", href: "https://x.com", Icon: FaXTwitter },
  { label: "YouTube", href: "https://youtube.com", Icon: FaYoutube },
];
export default function Footer() {
  const year = "2026";
  return (
    <footer className="mt-auto bg-[var(--color-secondary-dark)] text-[var(--color-cream)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <Link href="/" className="flex items-center gap-2.5 font-heading text-xl font-bold"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)]"><Pizza className="h-5 w-5" /></span>PizzaHub</Link>
          <p className="text-sm leading-relaxed text-[var(--color-cream)]/75">Hot &amp; fresh pizza from local restaurants, delivered to your door. Browse approved menu items and order in minutes.</p>
          <div className="flex gap-2">{SOCIALS.map(({ label, href, Icon }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-cream)]/30 transition hover:bg-[var(--color-primary)]"><Icon className="h-4 w-4" /></a>)}</div>
        </div>
        <div><h3 className="mb-3 font-heading font-bold">Explore</h3><ul className="space-y-2 text-sm text-[var(--color-cream)]/80">
          <li><Link href="/" className="hover:text-white">Home</Link></li><li><Link href="/menu" className="hover:text-white">Browse Menu</Link></li><li><Link href="/login" className="hover:text-white">Sign In</Link></li><li><Link href="/signup" className="hover:text-white">Sign Up</Link></li></ul></div>
        <div><h3 className="mb-3 font-heading font-bold">Categories</h3><ul className="space-y-2 text-sm text-[var(--color-cream)]/80">{CATEGORIES.map(c => <li key={c}><Link href={`/menu?category=${encodeURIComponent(c)}`} className="hover:text-white">{c}</Link></li>)}</ul></div>
        <div><h3 className="mb-3 font-heading font-bold">Contact</h3><ul className="space-y-2.5 text-sm text-[var(--color-cream)]/80">
          <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0" /> hello@pizzahub.local</li>
          <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" /> +880 1700-000000</li>
          <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" /> Dhanmondi, Dhaka 1209</li></ul></div>
      </div>
      <div className="border-t border-[var(--color-cream)]/15 py-5 text-center text-xs text-[var(--color-cream)]/65">&copy; {year} PizzaHub. All rights reserved.</div>
    </footer>
  );
}
