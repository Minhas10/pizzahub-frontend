# PizzaHub — Project Context

## Overview
PizzaHub (formerly the Kallyan events app in this repo) is a role-based pizza ordering & delivery platform: customers browse/order approved menu items, vendors manage restaurants + a Free (3 active items) / Premium (unlimited, Stripe subscription) plan, admins moderate users/items/transactions. Old events/Chotpoti-era business logic was replaced; reusable infra (Better Auth, Mongo singleton pattern, theme tokens, UI primitives) was preserved.

## Stack
Client: Next.js 16.5 App Router (JS), Tailwind v4, Framer Motion, lucide-react, Better Auth client. Server (`../pizzahub-server`): Express 5, MongoDB driver, Better Auth (node handler + JWT plugin, Google), jose JWKS, Stripe (Checkout subscriptions, **no webhooks**), Multer→ImgBB.

## Architecture
Next.js = frontend only (**no app/api routes**; the old auth route was deleted and Better Auth moved to Express `/api/auth/*`). Client calls Express with Bearer JWTs (`authClient.token()`); server verifies via JWKS, loads DB user, enforces role/blocked/ownership. Dashboards guarded client-side (`DashboardShell`, proxy cookie check) **and** server-side.

## Database (`groupdb`)
Better Auth collections `user` (actual name, verified), `session`, `account`, `verification`, `jwks`; business: `menuItems`, `orders`, `transactions` (unique sparse `stripeSessionId`/`stripeInvoiceId`). One global MongoClient singleton in server `db.js` (fixes TopologyClosed).

## Key decisions
- Supplied Stripe Price `price_1UmSo9FdOUpKZxsuo9ttI9mg` is **one-time** $200 → server resolves/creates matching recurring monthly Price `price_1UmT6UFdOUpKZxsuXsXJyrpk` on the same product for subscription mode (documented in server README).
- Role source of truth = DB `user.role` via `/api/me`; public signup forced to customer|vendor by a Better Auth create hook.
- Menu item detail (`/menu/[id]`, Client Component): `use(params)` exactly once inside `<Suspense>` (Next 16 + Cache Components). Bug was `use(use(params))`.
- Free-plan limit counted on pending+approved active items; enforced at vendor create/activate and admin approve, after live Stripe sync.

## Progress (verified 2026-12-14)
Done & tested via API: auth signup/roles/admin-block, JWT, blocked/role middleware, menu search/filter/sort/featured, order create/dup/cancel rules, vendor wrong-owner 403, free limit (create + admin approve), Stripe session creation + unpaid-verify rejection, ImgBB upload/reject, admin stats. Client: `npm run lint` 0 errors (9 warnings), `npm run build` passes; prod server smoke-tested (home SSR featured items, proxy redirects, 404).

## Known limitations / next steps
- Google OAuth callback redirect must be registered on the server origin in Google Console for production; not exercised end-to-end in this session.
- Paid Stripe Premium activation (checkout completion → verify) tested only up to session creation + unpaid rejection; complete a test-mode checkout to verify happy path.
- Without webhooks, subscription changes sync on next status/premium check (documented).
- Commit history: repos were initialized during the PizzaHub build; continue with descriptive commits per feature (assignment asks 20 client / 12 server — not fully reached in the initial build session).
- Seed demo data: `node seed.js` in server (2 vendors, 10 items).
