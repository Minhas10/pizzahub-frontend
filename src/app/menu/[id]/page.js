import { Suspense } from "react";
import { connection } from "next/server";
import MenuItemClient from "./MenuItemClient";

// Next.js 16: `params` is a Promise. Await it exactly once here in a Server
// Component (inside <Suspense>, after connection() so the route streams)
// and pass the plain id string to the Client Component. Never use(use(params)).
async function MenuItemInner({ params }) {
  await connection();
  const { id } = await params;
  return <MenuItemClient id={id} />;
}

export default function MenuItemPage({ params }) {
  return <Suspense fallback={<div className="py-24 text-center text-sm text-[var(--color-text-muted)]">Loading pizza…</div>}><MenuItemInner params={params} /></Suspense>;
}
