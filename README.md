# PizzaHub — Pizza Ordering & Delivery Platform (Client)

PizzaHub lets customers discover approved pizzas from local restaurants, vendors publish menu items (pending admin approval until live), and admins moderate users, menu items and transactions. Vendor Premium is a **Stripe subscription**; customer food orders need no online payment.

## Tech stack
Next.js 16.5 (App Router, JavaScript), Tailwind CSS v4, Better Auth (`better-auth/react` client + JWT plugin; server config in `src/app/lib/auth.js` exposed via the `src/app/api/auth/[...all]` route handler — the **only** Next.js API route, at the project owner's request 2026-12-14; it runs server-side, secrets are never browser-exposed), Framer Motion, lucide-react. All other application APIs live on the separate Express server.

## Run locally
```bash
npm install
cp .env.example .env   # fill values (see below)
npm run dev            # http://localhost:3000
npm run build && npm run start
npm run lint
```
The Express server must also be running (see server README).

## Environment variables (names only)
Browser-exposed: `NEXT_PUBLIC_SERVER_URL` (required: Express origin), `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (optional). Server-side Next.js (route handler only, never `NEXT_PUBLIC_`): `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (this client's origin), `CLIENT_URL`, `MONGODB_URI`, `MONGODB_DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Stripe/ImgBB secrets (`STRIPE_SECRET_KEY`, `IMGBB_API_KEY`) belong **only** in the server repo's `.env`.

## Features
- Public home with ≥6 featured approved/active items (Premium vendors first), category tiles, *Why Choose PizzaHub?*, *How PizzaHub Works*, Framer Motion reveals.
- Browse Menu: live search/filter/sort/pagination against `GET /api/menu-items?search=&category=&location=&sortBy=price&order=asc|desc&page=&limit=`.
- Private item details `/menu/[id]` (redirects to Sign In when logged out) with customer order form (delivery date/address/message, no Stripe for food).
- Role dashboards: customer (overview/my orders/settings), vendor (overview/menu items/add with **required ImgBB upload via server**/orders/subscription/settings), admin (overview/users/menu-items/transactions).
- Dark/light toggle, toasts, loading/empty/error states, custom 404.

## Next.js 16 params fix (`/menu/[id]`)
Root cause of the reported crash: `use(use(params))` — the first `use()` resolves the params Promise to a plain object, and passing that plain object into a second `use()` throws *"unsupported type was passed to use()"*.

Current structure (best fit for this route's architecture + Cache Components):
- `src/app/menu/[id]/page.js` — **Server Component**: `await connection()`, then `const { id } = await params;` (awaited exactly once, inside `<Suspense>`), passes the plain `id` string down.
- `src/app/menu/[id]/MenuItemClient.jsx` — Client Component receiving `{ id }`; all existing item-fetch/order-form logic is unchanged.
No `use(params)` / `use(use(params))` remains anywhere in the codebase.

## Auth flow
Sign up/in (email+password with password rules, or Google) go to Better Auth in this repo's Next.js route handler (`/api/auth/*`, same-origin; config in `src/app/lib/auth.js`, Mongo singleton in `src/app/lib/db.js`). After login the client fetches `GET /api/me` on Express (which verifies the JWT against this origin's JWKS at `/api/auth/jwks`) to get the trusted DB role, then redirects to `/dashboard` → role dashboard. Public signup can only create `customer`/`vendor` (auth hook forces anything else to `customer`); admins are promoted in MongoDB (see server README). Google authorized redirect: `<client-origin>/api/auth/callback/google`.

## Deployment
Deploy to Vercel; set `NEXT_PUBLIC_SERVER_URL` to the deployed Express server origin and the server-side auth/Mongo env vars above (`BETTER_AUTH_URL`/`CLIENT_URL` = this client's deployed origin). Google OAuth authorized redirect must include `<client-origin>/api/auth/callback/google`.
