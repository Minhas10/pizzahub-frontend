import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="font-heading text-7xl font-bold text-[var(--color-primary)]">404</p>
      <h1 className="mt-3 font-heading text-2xl font-bold">This slice is missing</h1>
      <p className="mt-2 text-sm text-[var(--color-text-muted)]">The page you are looking for does not exist or may have moved.</p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-[var(--color-primary)] px-7 py-3 text-sm font-bold text-white">Back to Home</Link>
    </div>
  );
}
