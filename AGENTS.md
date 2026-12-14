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

- Next.js 16.5 App Router frontend for "Kallyan", a community-events app. It is the client for a separate Express + MongoDB API in the sibling folder `../pizzahub-server`.
- Naming is inconsistent by history: `package.json` is `assignment-8`, the Vercel project is `social-development-frontend`, the README references `Social-development-platform-*`, and the product is "Kallyan". Trust the code, not the folder/project names.
- Plain JavaScript, not TypeScript. `@/*` maps to `src/*` (`jsconfig.json`). Shared shapes are JSDoc typedefs in `src/app/types/index.js`.
- This checkout has no `.git` directory, so git-based workflows/diffs are unavailable here.

## Commands

- `npm run dev` — Next dev server on :3000 (needs `.env`, MongoDB, and the Express API).
- `npm run lint` — the only automated check; runs `eslint` with no file args.
- `npm run build` / `npm run start` — production build/serve.
- No test runner or typecheck script exists. Do not claim tests pass.
- API: `cd ../pizzahub-server && node index.js` (no dev script; listens on `PORT` or 8000 unless `NODE_ENV=production`). `.env` there needs `MONGODB_URI` and `CLIENT_URL`.

## Next.js 16 / Cache Components quirks

- `next.config.js` enables `cacheComponents`, `partialPrefetching`, and `reactCompiler`.
- Server components that read live event data call `await connection()` from `next/server` and are rendered inside `<Suspense>` by the page. Keep both: with Cache Components, `connection()` outside a Suspense boundary makes the route block instead of streaming. See `src/app/page.js`, `src/app/events/page.js`, `src/app/events/[id]/page.js`.
- `params` is a Promise in server pages: `const { id } = await params`.
- Route guarding is split across two layers:
  - `src/proxy.js` — Next 16 renamed `middleware` to `proxy`; the export must be named `proxy`. Its matcher is `["/joined-events", "/events/:id*"]`; the zero-or-more `:id*` also matches `/events` itself, so the events list/detail require a session at request time.
  - `src/app/protected/ProtectedRoute.jsx` — client-side guard used by `/create-event`, `/manage-events`, and `/manage-events/[id]/edit`, which are not in the proxy matcher. Decide which layer owns any new protected route.
- Tailwind v4 via the `@tailwindcss/turbopack` loader; there is no `tailwind.config`. Theme tokens are CSS variables in `src/app/globals.css` (`--color-*`, with `.dark` overrides). Use those variables rather than hardcoded colors. The theme preference is persisted under the `kallyan-theme` localStorage key.

## Auth and API wiring

- BetterAuth config: `src/app/lib/auth.js`; handler: `src/app/api/auth/[...all]/route.js`; browser client: `src/app/lib/auth-client.js`; UI state/actions: `AuthProvider` + `useAuth` in `src/app/context/AuthContext.jsx`.
- Auth data lives in MongoDB database `groupdb` via `@better-auth/mongo-adapter`. `auth.js` throws at import time if `MONGODB_URI` is missing.
- Express calls requiring auth get a JWT through `getTokenFromClient()` or `getTokenFromServer()` and send `Authorization: Bearer <token>`; `src/app/lib/events.js` centralizes this. Public reads use `src/app/lib/events-api.js`, which sets `cache: "no-store"` and throws a "make sure the Express server is running" error when unreachable.
- The API verifies JWTs against the client's JWKS at `${CLIENT_URL}/api/auth/jwks` and uses JWT `sub` as the user id. Client-side ownership checks compare `event.organizerId` to `user.uid`, which `AuthContext` maps from `session.user.id`.
- Signup stores the avatar as a 128px JPEG data URL in `user.image` to stay inside BetterAuth's session cookie cache. Do not replace it with large originals or a file upload without checking that constraint.
- Env keys used: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `MONGODB_URI`, `NEXT_PUBLIC_SERVER_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `.env` is gitignored; never print or commit values.

## Conventions and gotchas

- UI primitives are in `src/app/components/ui/`. `Button` renders a `Link` when given `href` and defaults to `type="button"`, so form submit buttons must pass `type="submit"` explicitly.
- Event types are free-form strings; filter pills are derived from returned events (`EventsExplorer`), while `EventForm` has its own defaults. README category names are illustrative, not an enum.
- Event CRUD pages (`manage-events`, `joined-events`, `create-event`, edit flow) are client components that fetch Express in effects. Login/signup are client components that call BetterAuth through `useAuth`. Public server pages only read public event endpoints.
- `src/app/data/mockEvents.js` is currently not imported anywhere. Confirm before deleting or reusing it.

## Project documentation requirement

The project owner requires a maintained `docs/PROJECT_CONTEXT.md` covering overview, stack, architecture, folder structure, database design, auth, API, env vars, features, setup, deployment, progress, decisions, and next steps.

- Read it (and this file) before substantial work. If it is missing or stale, create/update it as part of the task.
- After changes, update it for new features, APIs, schema/architecture decisions, dependencies, and known issues; remove outdated claims.
- Keep it concise and structured; do not overwrite useful existing content, duplicate information, or add unrelated documentation files.
- Never document unverified work as complete, and never include secrets or credentials.
- Before finishing substantial work: review changes, verify docs match code, update progress/next steps, list which docs changed, and give a short handover summary.
AI Agent Project Documentation Rules
Main Objective
Maintain accurate and up-to-date project documentation so that any AI coding agent can understand the entire project, its architecture, current implementation, and development progress without relying on previous conversation history.
Documentation Requirements
Create and maintain the following file:
docs/PROJECT_CONTEXT.md
This file must contain:
Project Overview: Project purpose, goals, core features, and target users.
Technology Stack: Frontend, backend, database, libraries, frameworks, and external services.
Project Architecture: How different parts of the application communicate and work together.
Folder Structure: Important directories and files with explanations of their responsibilities.
Database Design: Collections, schemas, relationships, and important data structures.
Authentication & Authorization: Login methods, authentication flow, roles, and permissions.
API Documentation: Important endpoints, HTTP methods, request/response structures, and responsibilities.
Environment Configuration: Required environment variable names and their purposes. Never document actual secret values.
Core Features: How major features are implemented and how they interact.
Setup & Execution: Installation, configuration, development, build, and testing commands.
Deployment: Hosting platforms, deployment procedures, and important configuration requirements.
Development Progress: Completed features, ongoing tasks, pending features, known bugs, and unresolved issues.
Important Decisions: Significant architectural or technical decisions and the reasons behind them.
Next Steps: Clear priorities and recommended next development tasks.
Mandatory Agent Instructions
Before starting any substantial development task, read AGENTS.md and docs/PROJECT_CONTEXT.md.
Explore the existing codebase before making changes.
Never assume a feature, API, schema, or functionality exists without verifying it in the source code.
After completing a task, update docs/PROJECT_CONTEXT.md whenever the task introduces or changes relevant project information.
Document newly implemented features, modified APIs, database changes, architectural decisions, dependencies, and known issues.
Keep the documentation concise, structured, and technically accurate.
Remove outdated information when the actual implementation changes.
Never document functionality as completed unless it has actually been implemented and verified.
Do not overwrite existing useful documentation unnecessarily.
Do not include secrets, API keys, passwords, or private credentials.
Do not create unnecessary documentation files or duplicate existing information.
Final Handover Requirement
Before finishing a substantial task:
Review all relevant code changes.
Verify that the documentation reflects the actual implementation.
Update the project progress and next steps.
Clearly mention which documentation files were created or updated.
Provide a brief handover summary explaining what changed, what works, what remains, and what the next AI agent should know.
Important: Project documentation is a continuous responsibility, not a one-time task. Keep it updated throughout the entire development lifecycle.

