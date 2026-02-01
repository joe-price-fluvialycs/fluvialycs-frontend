# Fluvialycs Frontend

Flood risk analytics platform. Migrating from a legacy React 18 + MUI codebase — see `MIGRATION_PLAN.md` for progress.

## Tech Stack

- **Framework:** TanStack Start (React 19, Vite 7, Nitro)
- **Routing:** TanStack Router (file-based, auto-generated `routeTree.gen.ts`)
- **Data:** TanStack Query, TanStack Table, TanStack Form
- **Auth:** Clerk (`@clerk/clerk-react` — not `@clerk/tanstack-start`)
- **Styling:** Tailwind CSS 4, shadcn/ui (Radix primitives), Lucide icons
- **Linting/Formatting:** Biome (tabs, double quotes)
- **Testing:** Vitest, Testing Library, Playwright + `@clerk/testing`
- **DB:** Drizzle ORM + PostgreSQL
- **Monitoring:** Sentry
- **Package manager:** pnpm

## Commands

```
pnpm dev                        # Dev server (port 3000)
pnpm build                      # Production build
pnpm test                       # Run tests (Vitest)
pnpm exec playwright test       # Run E2E tests (requires .env.test)
pnpm exec playwright show-report # View E2E HTML report with screenshots
pnpm lint                       # Biome linter
pnpm format                     # Biome formatter
pnpm check                      # Lint + format
pnpm typecheck                  # TypeScript type check
pnpm knip                       # Find unused code/deps
pnpm test:watch                 # Vitest in watch mode
pnpm test:e2e:ui                # Playwright interactive UI
```

## Workflow Prerequisites

Before and after making any code changes, run these checks and fix all issues:

1. `pnpm check` — lint + format (Biome)
2. `pnpm typecheck` — TypeScript type check
3. `pnpm test` — unit tests (Vitest)

All checks must pass before committing. If a check fails, fix the issues and re-run until clean.

## Import Conventions

- Path alias: `@/` maps to `./src/` (configured in tsconfig + vite)
- Use `@/` for cross-directory imports, relative for same directory
- Clerk imports: always `@clerk/clerk-react`

## File & Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Components | PascalCase | `AppNav.tsx`, `PlanGate.tsx` |
| Hooks | camelCase, `use` prefix | `useTenant.ts`, `usePlan.ts` |
| Utilities/lib | camelCase | `api.ts`, `plans.ts` |
| Routes | kebab-case | `sign-in.tsx`, `sign-up.tsx` |
| Layout routes | underscore prefix | `_authenticated.tsx` |
| shadcn/ui | lowercase hyphenated | `ui/dropdown-menu.tsx` |
| Types | PascalCase | `Permission`, `TenantAsset` |

## Formatting (Biome)

- Tab indentation
- Double quotes
- Trailing commas in multi-line
- Auto-organized imports

## Directory Structure

```
src/
  routes/           # File-based routes (TanStack Router)
    _authenticated/ # Protected routes (dashboard, map, settings)
  components/       # React components
    ui/             # shadcn/ui primitives
  hooks/            # Custom hooks
  lib/              # Utilities, API client, types, config
  integrations/     # Clerk, TanStack Query providers
  test/             # Test helpers (setup, mocks, test-utils)
  assets/           # Static assets (SVG, PNG)
  db/               # Drizzle schema
e2e/                # Playwright E2E tests
```

## Auth & Authorization

Two orthogonal systems:

**Permissions** (role within org): `usePermissions()` + `<PermissionGate>`
- Clerk org roles mapped to app permissions (`org:<resource>:<action>` → `<action>:<resource>`)
- Type: `Permission` (e.g. `"read:dashboard"`, `"create:asset"`)

**Plan** (account tier): `usePlan()` + `<PlanGate>`
- Stored in Clerk `user.publicMetadata.plan` (`"free"` | `"paid"`)
- Config in `src/lib/plans.ts` (limits, features, flags)

**Tenant context**: `useTenant()`
- Returns org slug as tenant when in an org, user ID when personal
- `isPersonal` flag indicates personal context

## Routing

- File-based via TanStack Router — `src/routes/` auto-generates `routeTree.gen.ts`
- `_authenticated.tsx` is the auth guard layout (redirects to `/sign-in` if not signed in)
- Protected routes go in `src/routes/_authenticated/`
- Use `createFileRoute()` for route definitions

## Styling

- Tailwind utility classes directly in JSX
- `cn()` helper from `src/lib/utils.ts` (clsx + tailwind-merge)
- Add shadcn components: `pnpm dlx shadcn@latest add <component>`
- Brand primary: `#00199F`, font: Chakra Petch

## API Client

- Factory: `createApiClient(getToken)` in `src/lib/api.ts`
- Query options in `src/lib/queries.ts`
- Domain types in `src/lib/domain.ts`
- Native fetch with Clerk token auth

## Testing

**Unit tests (Vitest + Testing Library):**
- Config in `vitest.config.ts` (separate from `vite.config.ts` to avoid TanStack Start/Nitro plugin conflicts)
- Test files adjacent to source: `utils.test.ts` next to `utils.ts`
- Test helpers in `src/test/`: `setup.ts` (cleanup + jest-dom), `mocks.ts` (Clerk mock factories), `test-utils.tsx` (custom render with QueryClientProvider)
- Clerk hooks mocked via `vi.mock("@clerk/clerk-react")` — use presets from `src/test/mocks.ts` (`freeUser`, `paidUser`, `adminUser`, `memberUser`, `personalContext`)
- `@tanstack/react-router` Link mocked as an anchor tag in component tests
- API tests mock `global.fetch` directly (no MSW)

**E2E tests (Playwright + @clerk/testing):**
- Config in `playwright.config.ts`, tests in `e2e/`
- Requires `.env.test` (gitignored) with: `VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `E2E_CLERK_USER_USERNAME`, `E2E_CLERK_USER_PASSWORD`
- Setup project pattern: `e2e/global.setup.ts` runs `clerkSetup()`, chromium project depends on it
- Each authenticated test calls `clerk.signIn()` in `beforeEach` (no saved storageState)
- Clerk device verification must be disabled in the test Clerk instance dashboard

## Deployment

**Platform:** Vercel (Nitro `vercel` preset configured in `vite.config.ts`)

**Environments:**

| Environment | URL | Trigger |
|-------------|-----|---------|
| Preview | `*.vercel.app` (unique per commit) | Push to any branch |
| Staging (optional) | `staging.fluvialycs.com` | Push to `main` |
| Production | `app.fluvialycs.com` | GitHub Release published |

**Environment variables (set in Vercel dashboard):**
- `VITE_CLERK_PUBLISHABLE_KEY` — Clerk publishable key (different per environment)
- `VITE_SENTRY_DSN` — Sentry error tracking DSN (optional)

**CI/CD:**
- `.github/workflows/ci.yml` — Runs `pnpm check`, `pnpm typecheck`, `pnpm test` on PRs and pushes to `main`
- `.github/workflows/deploy-production.yml` — Triggers Vercel production deploy on GitHub Release via deploy hook
- Vercel auto-deploys preview environments on every push (no GitHub Actions needed for previews)
- Production deploys gated by `vercel.json` (`deploymentEnabled.main: false`)

**Config files:**
- `vercel.json` — Vercel project config (production deploy gating)
- `vite.config.ts` — `nitro({ preset: "vercel" })` for Vercel-compatible build output

**GitHub secrets required:**
- `VERCEL_DEPLOY_HOOK` — Vercel deploy hook URL (created in Vercel Project Settings → Git → Deploy Hooks)
