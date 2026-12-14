# PizzaHub — Pizza Ordering & Delivery Platform (Client)

PizzaHub lets customers discover approved pizzas from local restaurants, vendors publish menu items (pending admin approval until live), and admins moderate users, menu items and transactions. Vendor Premium is a **Stripe subscription**; customer food orders need no online payment.

## Tech stack
Next.js 16.5 (App Router, JavaScript), Tailwind CSS v4, Better Auth client (`better-auth/react`, JWT plugin), Framer Motion, lucide-react. Backend is the separate Express server — **no Next.js API routes are used for application APIs** (Better Auth is mounted on Express at `/api/auth/*`).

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
`NEXT_PUBLIC_SERVER_URL`, `BETTER_AUTH_URL` (legacy, unused by client now), `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (optional; Checkout is hosted by Stripe), `MONGODB_URI`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (kept for local parity; auth itself runs on the server).

## Features
- Public home with ≥6 featured approved/active items (Premium vendors first), category tiles, *Why Choose PizzaHub?*, *How PizzaHub Works*, Framer Motion reveals.
- Browse Menu: live search/filter/sort/pagination against `GET /api/menu-items?search=&category=&location=&sortBy=price&order=asc|desc&page=&limit=`.
- Private item details `/menu/[id]` (redirects to Sign In when logged out) with customer order form (delivery date/address/message, no Stripe for food).
- Role dashboards: customer (overview/my orders/settings), vendor (overview/menu items/add with **required ImgBB upload via server**/orders/subscription/settings), admin (overview/users/menu-items/transactions).
- Dark/light toggle, toasts, loading/empty/error states, custom 404.

## Next.js 16 params fix
In `/menu/[id]` the Client Component resolves the async params Promise **exactly once** via `const { id } = use(params)` inside a `<Suspense>` boundary (required by Cache Components). The reported crash came from `use(use(params))`: the first `use()` returns a plain object, and passing that object to a second `use()` throws *"unsupported type was passed to use()"*.

## Auth flow
Sign up/in (email+password with password rules, or Google) go to the Express Better Auth server (`NEXT_PUBLIC_SERVER_URL/api/auth/*`). After login the client fetches `GET /api/me` (JWT verified server-side against the server JWKS) to get the trusted DB role, then redirects to `/dashboard` → role dashboard. Public signup can only create `customer`/`vendor` (server forces anything else to `customer`); admins are promoted in MongoDB (see server README).

## Deployment
Deploy to Vercel; set `NEXT_PUBLIC_SERVER_URL` to the deployed Express server origin. Google OAuth authorized redirect must include `<server-url>/api/auth/callback/google`.
