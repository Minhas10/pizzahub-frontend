<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Repository guide

## What this is

- **PizzaHub** — pizza ordering & delivery platform. This repo (`pizzahub-client`) is the Next.js 16.5 App Router frontend (JavaScript/JSX, `@/*` → `src/*`). The separate Express server in sibling `../pizzahub-server` provides all business APIs. The **only** Next.js API route is the Better Auth handler (`src/app/api/auth/[...all]`, owner's decision 2026-12-14) — do not add other `src/app/api` routes.
- Trust the code/README/docs over legacy names (package name `assignment-8`; old "Kallyan/events" text was replaced 2026-12-14). Roles everywhere: `customer | vendor | admin`.
- Read `docs/PROJECT_CONTEXT.md` (maintained, verified 2026-12-14) and both READMEs before substantial work; update them after changes.

## Commands

- `npm run dev` (:3000), `npm run lint` (eslint; currently 0 errors, warnings only), `npm run build` / `npm run start` (passes 2026-12-14).
- Server: `cd ../pizzahub-server && node index.js` (:8000). No test runner exists — do not claim tests pass without running the live E2E flow.

## Next.js 16 / Cache Components quirks

- `next.config.js`: `cacheComponents`, `partialPrefetching`, `reactCompiler`.
- Live-data server components call `await connection()` (`next/server`) inside `<Suspense>` (see `src/app/page.js` FeaturedGrid, `src/app/menu/[id]/page.js`).
- Dynamic `params` is a Promise: await it **once** in a Server Component and pass the plain id to the client (current `/menu/[id]` pattern: server `page.js` → `MenuItemClient.jsx`). Never `use(use(params))` (first `use()` returns a plain object; second throws "unsupported type was passed to use()") and never destructure a still-pending Promise synchronously.
- Do not read `new Date()` during prerender (Footer now sets the year in a client effect — Cache Components rejects unstable values).
- Route guarding: `src/proxy.js` (Next 16 middleware rename; matcher `/dashboard/:path*`, `/menu/:path+`; cookie-presence UX redirect only) + `ProtectedRoute.jsx` + dashboard guards. Real authorization is always the Express JWT/role check.

## Auth and API wiring

- Better Auth lives in this repo's **Next.js route handler** (`src/app/api/auth/[...all]/route.js` → `toNextJsHandler(auth)`; config `src/app/lib/auth.js`, Mongo singleton `src/app/lib/db.js`, `jwt()`+`nextCookies()` plugins) — moved here at the owner's request 2026-12-14 (deviates from the assignment's original Express-only rule; owner decision). Browser client: `src/app/lib/auth-client.js` (same-origin default `/api/auth`, `jwtClient()`, credentials included). This is the ONLY Next API route; all business APIs stay on Express, which verifies JWTs against `<CLIENT_URL>/api/auth/jwks`.
- `src/app/lib/api.js#apiFetch` centralizes HTTP (JWT via `getTokenFromClient()` → `authClient.token()`, `Authorization: Bearer`); `getMe()`, `dashboardPathFor(role)`, `uploadImage()` (server ImgBB endpoint) live there too.
- `AuthContext` merges the Better Auth session with `GET /api/me` (trusted DB role/plan/blocked). Never trust frontend role/plan.
- Signup compresses the optional avatar to 128px JPEG data URL (cookie-size constraint) — don't store large originals in `user.image`.
- Client env: browser-safe `NEXT_PUBLIC_SERVER_URL` (+ optional `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`) plus **server-side Next** vars for auth (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CLIENT_URL`, `MONGODB_URI`, `MONGODB_DB`, `GOOGLE_CLIENT_ID/SECRET` — never `NEXT_PUBLIC_`). Stripe/ImgBB secrets live only in `../pizzahub-server/.env`. DB: `groupdb`; Better Auth user collection is `user`. Google redirect: `<client-origin>/api/auth/callback/google`.

## Business invariants (do not weaken)

- New menu items: `status:"pending"`; only `approved && isActive` is public/orderable; vendors never set status; editing an approved item → `pending`.
- Free vendor limit: 3 active items, enforced server-side (create/activate/admin-approve); Premium syncs from Stripe before premium-only ops.
- Stripe = vendor Premium **subscription only, no webhooks anywhere**: server retrieves Checkout Session + Subscription + Invoice directly (`verify-payment`, `subscription-status`/`sync-subscription`, `cancel-subscription` at period end). `STRIPE_PRICE_ID` must be recurring — server throws loudly on one-time prices (owner-supplied `price_1UmSo9FdOUpKZxsuo9ttI9mg` is one-time; see server README).
- Customer food orders never use Stripe. Order statuses: `pending|accepted|rejected|cancelled`; only pending can transition.
- ImgBB menu images upload through the server (`POST /api/upload/menu-image`, 5MB, JPG/PNG/WebP); key stays server-side.

## Conventions and gotchas

- `Button` (`components/ui/`) renders a `Link` when given `href` and defaults `type="button"` — pass `type="submit"` explicitly in forms.
- Categories are a fixed enum in `src/app/lib/api.js#CATEGORIES` (mirrored server-side): Classic/Vegetarian Pizzas, Meat Lovers, Specialty/Gourmet, Sides & Appetizers, Beverages & Desserts.
- Tailwind v4, theme via CSS variables in `globals.css` (`--color-*`, `.dark`); theme key `pizzahub-theme` (legacy `kallyan-theme` still read). Use X logo (`FaXTwitter`), not the Twitter bird.
- Dashboard pages are client components fetching Express in effects; home/browse are public.

## Project documentation requirement

The project owner requires a maintained `docs/PROJECT_CONTEXT.md` covering overview, stack, architecture, folder structure, database design, auth, API, env vars, features, setup, deployment, progress, decisions, and next steps.

- Read it (and this file) before substantial work. If it is missing or stale, create/update it as part of the task.
- After changes, update it for new features, APIs, schema/architecture decisions, dependencies, and known issues; remove outdated claims.
- Keep it concise and structured; do not overwrite useful existing content, duplicate information, or add unrelated documentation files.
- Never document unverified work as complete, and never include secrets or credentials.
- Before finishing substantial work: review changes, verify docs match code, update progress/next steps, list which docs changed, and give a short handover summary.
