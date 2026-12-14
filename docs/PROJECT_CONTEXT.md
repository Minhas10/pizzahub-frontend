# PizzaHub — Project Context

_Last verified against code + live local servers: 2026-12-14._

## Overview
PizzaHub is a role-based pizza ordering/delivery platform: customers browse
admin-approved pizzas and place (unpaid-online) delivery orders; vendors
publish menu items (pending until admin approval) and manage orders;
vendors upgrade Free→Premium via Stripe **subscription**; admins moderate
users/menu items and view transactions. Frontend-design skill is installed
at repo-root `../.agents/skills/frontend-design` (project-level, shared).

## Stack
Client: Next.js 16.5.0 App Router (JavaScript/JSX, `cacheComponents`,
`partialPrefetching`, React Compiler), Tailwind CSS v4, Better Auth React
client + JWT plugin, Framer Motion, lucide-react/react-icons.
Server (`../pizzahub-server`): Express 5, MongoDB driver 7, Better Auth 1.7
(mongodbAdapter + `jwt()` plugin, mounted at `/api/auth/*splat` via
`toNodeHandler`), `jose` JWKS verification, `multer`, Stripe SDK 23.
DB: MongoDB `groupdb`; Better Auth collections `user/account/session/verification`
+ business `menuItems/orders/transactions`.

## Architecture
Next.js = frontend only (**zero** `src/app/api` routes). All APIs/business
logic/Stripe/ImgBB run on the existing Express server. Browser calls use
`src/app/lib/api.js#apiFetch` (JWT from `authClient.token()`, credentials
included). Auth state: `AuthContext` merges Better Auth session with
`GET /api/me` (trusted DB role/plan). Route protection: `src/proxy.js`
(Next 16 middleware rename; cookie presence only — UX) + client dashboard
guards + authoritative Express JWT/role/blocked checks.

## Folder structure (client)
`src/app/page.js` home (featured/categories/Why/How), `menu/page.js` browse,
`menu/[id]/page.js` (server wrapper) + `MenuItemClient.jsx`, `login/`,
`signup/`, `payment-success/`, `payment-cancelled/`, `dashboard/{admin,
customer,vendor}/…`, `components/` (Navbar, Footer, MenuCard,
DashboardShell, ProfileSettings, GoogleSignInButton, ThemeToggle, Toaster,
Reveal, ui/), `context/AuthContext.jsx`, `lib/{api,auth-client,
getTokenFromClient}.js`, `protected/ProtectedRoute.jsx`, `not-found.js`.
Server: `index.js` (all routes), `auth.js`, `db.js`, `vercel.json`.

## Database design
See server README "Collections". Key rules: new items `pending`; only
`approved && isActive` public/orderable; order statuses
`pending|accepted|rejected|cancelled`; vendor free limit = 3 active
pending/approved items (backend-counted); transactions unique on
`stripeSessionId`/`stripeInvoiceId`.

## Auth & authorization
Email/password (min 6, ≥1 upper + ≥1 lower client+server) and Google.
Public signup: customer/vendor only (server hook sanitizes; admin attempts
→ customer). Google users pick customer/vendor once via
`POST /api/me/onboarding-role`. JWT: Better Auth JWT plugin → client
`authClient.token()` → Express `verifyToken` (`jose.jwtVerify` vs server
JWKS, signature+expiry, DB role, blocked check) → `requireRole`.

## API documentation
Full list in server README. Notable: `GET /api/menu-items?search=&category=
&location=&sortBy=price&order=asc|desc&page=&limit=`, featured ranking
(Premium vendors first), Stripe `create-checkout-session` → hosted Checkout
(subscription mode) → `payment-success?session_id=` → `verify-payment`
(server retrieves Session+Subscription+Invoice directly; **no webhooks
anywhere**) → `subscription-status`/`sync-subscription` reconciliation →
`cancel-subscription` (at period end), ImgBB via
`POST /api/upload/menu-image`. Customer orders have no Stripe step.

## Environment (names only)
Client: `NEXT_PUBLIC_SERVER_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
Server: `MONGODB_URI`, `MONGODB_DB`, `CLIENT_URL`, `PORT`,
`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID/SECRET`,
`STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID` (**recurring** price required),
`IMGBB_API_KEY`. ⚠️ Stripe mismatch (verified 2026-12-14): owner-supplied
`price_1UmSo9FdOUpKZxsuo9ttI9mg` is one-time $200 and unusable in
subscription mode; configured recurring monthly price on same product is in
server `.env`. Server throws loudly if a one-time price is configured.

## Setup & execution
Client: `npm install && npm run dev` (:3000). Server: `npm install &&
node index.js` (:8000). Checks: client `npm run lint` (0 errors),
`npm run build` ✅ 2026-12-14. No test runner exists; live E2E was run
manually via API scripts (see Progress).

## Deployment
Client → Vercel with `NEXT_PUBLIC_SERVER_URL` = server origin. Server →
Vercel (`vercel.json`, exports app in production) with all server env vars;
Google callback `<BETTER_AUTH_URL>/api/auth/callback/google`.

## Progress
Done & verified live: auth (signup rules, admin-sanitization, Google wiring),
JWT/JWKS + role/blocked middleware (401/403), menu CRUD + approval +
free-limit (create/edit/activate/admin-approve), public search/filter/
price sort/pagination + featured, item details (`/menu/[id]`, Next 16
params fix: server wrapper awaits params once → client prop; also fixed
Footer `new Date()` prerender failure), orders (place 201, duplicate 409,
customer cancel pending-only, vendor/admin ordering 403), dashboards with
real stats, Stripe test-mode Checkout creation (200, subscription mode)
and bogus-session verify rejection, ImgBB server upload path, dark/light,
404 page. Lint 0 errors; production build passes; all test users/orders
created during E2E were deleted from MongoDB.
Pending/manual: real-money Stripe payment by a human (test mode keys in
use locally), ImgBB live upload with real key + real image, Google OAuth
in production domains, git remotes (both repos have local history —
client 13 commits, server 8 as of 2026-12-14; no remotes configured.
Add GitHub remotes and push; the assignment's 20/12-commit counts cannot
be fabricated retroactively — build them with real future commits),
optional features beyond dark/light (reviews, favorites, timeline, email)
not implemented.

## Key decisions
Express-only backend (no Next API routes); Better Auth on Express with JWT
plugin (JWKS on same server); single cached MongoClient shared by auth+APIs
(TopologyClosed); subscription (not one-time) Premium with direct Stripe
retrieval + sync-before-premium-ops (no webhooks — changes detected at
sync time, documented limitation); server throws on one-time Stripe price
instead of silently substituting/creating; editing approved item → pending.

## Next steps
1. Add GitHub remotes for both repos; push; build history with real commits.
2. Human-test one real (or Stripe test-mode) Premium checkout end-to-end in
   a browser, plus one ImgBB photo upload.
3. Promote evaluator admin in MongoDB (`user.role="admin"`), share creds
   securely (never in repo/README).
4. Optional: reviews/ratings or order-status timeline if time permits.
