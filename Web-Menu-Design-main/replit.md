# Camellia Restaurant Menu

A full-stack digital menu web app for Camellia, a premium café and restaurant brand in Rwanda. Includes a public-facing menu and a hidden admin dashboard.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/camellia-menu run dev` — run the frontend (port 20015)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter routing, TanStack React Query, shadcn/ui, Tailwind CSS
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Auth: JWT (stored in localStorage as `camellia_token`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/` — Database tables (admins, categories, menu_items, activity_log)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/middlewares/auth.ts` — JWT middleware
- `artifacts/camellia-menu/src/` — React frontend
- `artifacts/camellia-menu/src/pages/public/menu.tsx` — Public menu page
- `artifacts/camellia-menu/src/pages/admin/` — Admin dashboard pages

## Architecture decisions

- JWT auth stored in localStorage, injected via `setAuthTokenGetter` in the api-client-react custom-fetch
- Admin-only routes (create/update/delete) protected by `requireAuth` middleware
- Public GET routes (categories, menu-items) are unauthenticated so the public menu works without login
- Activity log table records every CRUD action for the dashboard activity feed
- Prices stored as integers in RWF (Rwandan Franc)

## Product

- **Public menu** (`/`): premium digital menu matching the Camellia PDF booklet, grouped by category, searchable
- **Admin login** (`/admin/login`): username + password auth, demo credentials shown on page
- **Admin dashboard** (`/admin`): stats cards + recent activity feed
- **Category management** (`/admin/categories`): full CRUD with search and pagination
- **Menu item management** (`/admin/menu-items`): full CRUD with category filter, search, availability toggle

## User preferences

- No order management, payments, image upload, or delivery system
- All menu changes in admin instantly reflect on the public menu via React Query cache invalidation

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `lib/api-spec/openapi.yaml`
- `setAuthTokenGetter` must be imported from `@workspace/api-client-react` (the root barrel), NOT from the deep path `/src/custom-fetch`
- JWT secret falls back to a hardcoded string — set `SESSION_SECRET` env var in production

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
