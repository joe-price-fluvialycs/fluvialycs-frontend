# Fluvialycs Frontend Migration — Progress Tracker

## Context

Migrating the Fluvialycs frontend from an old repo into this new one. The old repo is at `/Users/joeprice/Documents/personal/fluvialycs/frontend` (branch `refactor/migrate-to-react`). It uses React 18, MUI v6, SCSS, React Router, AWS Cognito, Leaflet, and Axios.

This repo uses TanStack Start, React 19, shadcn/ui + Tailwind CSS 4, TanStack Router (file-based), TanStack Query, Clerk (auth + organizations), and native fetch.

### Key decisions made
- **Auth:** Clerk (not Cognito). Self-service sign-up enabled. GitHub-style model: personal accounts (free tier) + optional organisations (paid feature).
- **Multi-tenancy:** Clerk Organizations (not subdomain-based). Org slug = tenant ID for API calls. Users without an org operate in "personal" context (user ID as tenant).
- **Plan/Tier:** Stored in Clerk `user.publicMetadata.plan`. Free tier = limited assets, basic features, no org creation. Paid tier = orgs, invites, higher limits. Managed via Clerk dashboard for now, Stripe later.
- **Permissions:** Clerk org-level roles/permissions (not custom roles API). Clerk permissions use format `org:<resource>:<action>`, mapped to app format `<action>:<resource>`.
- **Styling:** shadcn/ui + Tailwind (not MUI + SCSS).
- **Maps:** MapLibre GL JS via `react-map-gl` (not Leaflet).
- **Charts:** shadcn Charts / recharts (not MUI X Charts).
- **Brand:** Primary color `#00199F`, font Chakra Petch.

---

## Completed

### Phase 1: Foundation
- [x] **Theme & Branding** — Chakra Petch font (`@fontsource/chakra-petch`), `--primary` set to `#00199F`, brand assets copied from old repo into `src/assets/`
- [x] **Domain Types** — `src/lib/domain.ts` (TenantAsset, User, Team, Permission, payloads)
- [x] **Config** — `src/lib/config.ts` (API base URLs), `src/lib/constants.ts` (map defaults, postcode regex)
- [x] **API Layer** — `src/lib/api.ts` (fetch client with Clerk token auth, all tenant/asset/user/team endpoints)
- [x] **Query Factories** — `src/lib/queries.ts` (TanStack Query options for assets, masks, users, teams)
- [x] **Utilities** — `src/lib/utils.ts` (risk colors, date helpers, currency formatting, file parsing)
- [x] **Hooks** — `src/hooks/useApiClient.ts`, `useLocalStorage.ts`, `useTenant.ts`, `usePermissions.ts`
- [x] **Route Structure** — Removed all `/demo/*` routes. Created `_authenticated` layout, placeholder pages for dashboard, map, settings (users/teams/roles)
- [x] **App Shell** — `src/components/AppNav.tsx` (fixed white bar, logo, nav links, org switcher, user menu), `src/components/UserMenu.tsx` (avatar, dropdown with Settings + Sign Out)
- [x] **Permissions** — `src/hooks/usePermissions.ts` (Clerk org permissions), `src/components/PermissionGate.tsx`

### Auth & Multi-tenancy
- [x] **Sign-in page** — `src/routes/sign-in.tsx`, Clerk `<SignIn />` with split layout (logo + form left, hero image right), invitation-only (sign-up footer hidden)
- [x] **Clerk Organizations** — `OrganizationSwitcher` in nav, `OrganizationList` shown when no org selected in `src/routes/_authenticated.tsx`
- [x] **`useTenant` hook** — `src/hooks/useTenant.ts`, returns org slug/ID from Clerk `useOrganization()`
- [x] **Removed custom roles API** — No `Role`/`RolePayload` types, no `getRoles`/`addRole`/`deleteRoles` in API client

---

## Remaining

### Phase 1.5: Self-Service Sign-Up + Free Tier (Personal/Org Model)

Shift from invitation-only to a GitHub-style model: users sign up for a **personal account** (free tier), and can optionally **create organisations** (paid feature). Personal accounts have limited assets and basic features. Orgs unlock invites, higher limits, and advanced features.

#### Enable Sign-Up
- [x] **`src/routes/sign-in.tsx`** — Removed `footerAction: { display: "none" }`, added `fallback` loading spinner
- [x] **`src/routes/sign-up.tsx`** (new) — Clerk `<SignUp />` component, matching split layout, `fallback` spinner

#### Support Personal Context (No Org Required)
- [x] **`src/routes/_authenticated.tsx`** — Removed mandatory org selection wall
- [x] **`src/hooks/useTenant.ts`** — Returns user ID as tenant when no org active, added `isPersonal` flag
- [x] **`src/components/AppNav.tsx`** — Org switcher with `hidePersonal={false}`, "Create Organisation" gated by plan

#### Plan/Tier System
- [x] **`src/lib/plans.ts`** (new) — FREE (maxAssets=5) and PAID tiers, feature flags, limits
- [x] **`src/hooks/usePlan.ts`** (new) — Reads `useUser().user.publicMetadata.plan`, defaults to `"free"`, exposes `canCreateOrg()`, `getMaxAssets()`, `hasFeature()`
- [x] **`src/components/PlanGate.tsx`** (new) — Plan-based conditional rendering with upgrade fallback

**Plan storage:** Clerk user `publicMetadata.plan` (e.g. `"free"` or `"paid"`). Readable client-side via `useUser().user.publicMetadata`. Writable via Clerk dashboard (manual) or Clerk Backend API (for future Stripe webhook automation). Org-level limits can live in `organization.publicMetadata` later.

**Management (for now):** Plan upgrades managed manually through the Clerk dashboard by editing user metadata. When Stripe is added later, a webhook handler will call the Clerk Backend API to update `publicMetadata.plan` on payment events.

#### Feature Gating Points
- [ ] **Org creation** — Gated behind paid plan. Free users see "Upgrade to create an organisation" prompt.
- [ ] **Member invites** — Only available within orgs (which require paid plan).
- [ ] **Asset count** — Enforce limit in `AddAssetModal` / `UploadAssetsModal` and API layer.
- [ ] **Advanced features** — TBD, gating infrastructure in place for future use.

#### Permission vs Plan (Two Orthogonal Systems)
- `usePermissions` → role-based access **within orgs** (what role a member has)
- `usePlan` → tier-based feature gating (what features your account can access)

#### Additional Fixes
- [x] **`src/integrations/clerk/provider.tsx`** — Fixed `signUpUrl` (was `"/sign-in"`), added `signInUrl="/sign-in"`
- [x] **`src/routes/__root.tsx`** — Added loading spinner in `AppLayout` while Clerk initialises
- [x] **`CLAUDE.md`** — Created project conventions file

#### Deferred
- Stripe/payment integration (manual upgrades for now)
- Backend enforcement (frontend gating only for now)
- Specific tier pricing/limits (TBD, system designed to be easily adjustable)

#### Files Summary

| File | Action | Purpose |
|------|--------|---------|
| `src/routes/sign-up.tsx` | Create | Sign-up page with Clerk component |
| `src/routes/sign-in.tsx` | Modify | Unhide sign-up footer link |
| `src/routes/_authenticated.tsx` | Modify | Remove mandatory org wall, support personal context |
| `src/hooks/useTenant.ts` | Modify | Return personal context when no org selected |
| `src/hooks/usePlan.ts` | Create | Plan tier checking hook |
| `src/lib/plans.ts` | Create | Plan definitions, limits, feature flags |
| `src/components/PlanGate.tsx` | Create | Conditional rendering based on plan |
| `src/components/AppNav.tsx` | Modify | Update org switcher for personal + create org |

### Testing Approach

**TDD across the project.** Each phase writes tests first, then implements. Every phase must leave `pnpm test` and `pnpm exec playwright test` green before moving on.

#### Phase 1.6: Test Infrastructure + Foundation Tests ✅

Set up testing tooling and write tests for everything built in Phases 1–1.5.

- [x] **Vitest infrastructure** — `vitest.config.ts` (jsdom, globals, `@/` alias), `src/test/setup.ts` (cleanup + jest-dom), `src/test/mocks.ts` (Clerk mock factories with presets), `src/test/test-utils.tsx` (custom render with QueryClientProvider)
- [x] **Unit tests (105 tests, 13 files)** — `utils.test.ts`, `plans.test.ts`, `queries.test.ts`, `api.test.ts`, `constants.test.ts`, `usePermissions.test.ts`, `usePlan.test.ts`, `useTenant.test.ts`, `useLocalStorage.test.ts`, `PermissionGate.test.tsx`, `PlanGate.test.tsx`, `AppNav.test.tsx`, `UserMenu.test.tsx`
- [x] **E2E infrastructure (Playwright + Clerk)** — `playwright.config.ts`, `e2e/global.setup.ts`, `e2e/auth.spec.ts` (redirect guards, sign-in/sign-up pages, sign-in/sign-out flows), `e2e/navigation.spec.ts` (nav bar, links, user menu)

**Notes for future phases:**
- **Vitest config is separate from vite.config.ts** to avoid TanStack Start/Nitro plugin conflicts in the test environment
- **Clerk mocks** (`src/test/mocks.ts`) have presets: `freeUser`, `paidUser`, `adminUser`, `memberUser`, `personalContext` — reuse these in all future component/hook tests
- **E2E auth pattern:** Each authenticated test calls `clerk.signIn()` in `beforeEach` (no saved storageState). Requires `.env.test` with `VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `E2E_CLERK_USER_USERNAME`, `E2E_CLERK_USER_PASSWORD`
- **Clerk device verification must be disabled** in the Clerk dashboard for the test instance, otherwise E2E sign-in will hang waiting for email verification
- **Playwright setup project pattern** (not `globalSetup` config) — `e2e/global.setup.ts` runs `clerkSetup()` as a test fixture, chromium project depends on it
- **Screenshots enabled** in Playwright config (`screenshot: "on"`) — visible in HTML report via `pnpm exec playwright show-report`
- **API tests mock `global.fetch`** directly (no MSW) — pattern established in `src/lib/api.test.ts`
- **`@tanstack/react-router` Link** is mocked as an anchor tag in component tests (see `AppNav.test.tsx`)

#### TDD in subsequent phases

Each phase (2, 3, 4) follows this cycle:
1. **Write tests first** for the new component/hook/route (they will fail)
2. **Implement** until tests pass
3. **Run full suite** (`pnpm test`) to confirm no regressions
4. **Add E2E specs** for critical user flows introduced in that phase
5. **Run E2E** (`pnpm exec playwright test`) before marking phase complete

### Phase 2: Dashboard _(mostly complete)_

**Completed:**
- [x] **Dependencies** — `recharts`, `date-fns`, shadcn `card`/`table`/`dialog`/`chart`/`checkbox`/`badge`
- [x] **Data logic** — `src/lib/dashboard.ts` (`getAtRiskAssets`, `getAtRiskByType`, `getTotalValueAtRisk`, `getPropertiesStatsData`) + `src/lib/dashboard.test.ts` (12 tests)
- [x] **AtRiskPieChart** — `src/components/dashboard/AtRiskPieChart.tsx` + test (3 tests)
- [x] **EstimatedValueCard** — `src/components/dashboard/EstimatedValueCard.tsx` + test (3 tests)
- [x] **PropertiesStatsChart** — `src/components/dashboard/PropertiesStatsChart.tsx` + test (3 tests)
- [x] **AssetTable** — `src/components/dashboard/AssetTable.tsx` + test (11 tests) — TanStack Table, checkbox selection, risk dropdown, permission-gated add/delete, loading skeletons
- [x] **AddAssetModal** — `src/components/dashboard/AddAssetModal.tsx` + test (4 tests) — JSON file upload with preview
- [x] **DeleteAssetsModal** — `src/components/dashboard/DeleteAssetsModal.tsx` + test (4 tests) — bulk delete confirmation
- [x] **Dashboard route** — `src/routes/_authenticated/dashboard.tsx` — orchestrator with 3-col card grid + table + modals
- [x] **E2E tests** — `e2e/dashboard.spec.ts` (6 tests) — page load, cards, table, dropdown, add button
- [x] **Nav fix** — Dashboard link now visible in personal context (`isPersonal || hasPermission("read:dashboard")`) in `AppNav.tsx`
- [x] **Dev demo data** — `src/lib/fixtures.ts` (8 UK assets), `src/hooks/useDemoData.ts`, toggle via `VITE_USE_DEMO_DATA=true` in `.env.local`

**Completed (session 2):**
- [x] **New widgets** — RiskTrendDeltaCard (risk delta with colored arrows), RecentActivityFeed (risk change timeline derived from asset data), RiskHeatmapTable (asset × time period matrix with colored cells), MapPreview (placeholder card linking to `/map` with regional cluster badges)
- [x] **New data functions** — `src/lib/dashboard.ts`: `getRiskTrendDelta`, `getRecentActivity`, `getRiskHeatmapData`, `getMapPreviewData` — all pure functions with tests
- [x] **Dashboard layout** — 4-row responsive grid: row 1 (4-col metrics cards), row 2 (3:2 heatmap + activity), row 3 (map preview), row 4 (asset table)
- [x] **Widget configurator (v1)** — `src/lib/widgetConfig.ts` (registry, types), `src/hooks/useWidgetConfig.ts` (localStorage persistence), `src/components/dashboard/WidgetConfigurator.tsx` (dialog with switches). "Configure" button in dashboard header. Widgets toggle on/off, layout reflows, config persists.
- [x] **Chart overflow** — Already resolved: `AtRiskPieChart` uses `h-48 w-full` + `overflow-hidden` on Card. `PropertiesStatsChart` same pattern. E2E narrow viewport test confirms no overflow.

**Test totals:** 230 unit tests (29 files), 14 E2E tests (1 file) — all passing

**Remaining:**
- [ ] **Widget configurator redesign (v2)** — Current v1 is a simple switch list. Redesign to show a **gallery/preview of widget types** with descriptions of what data each widget shows, not just names + toggles. Each widget card in the configurator should have: widget name, 1-line description of what it displays (e.g. "Shows change in at-risk asset count compared to the previous time period"), and a visual preview or icon. Make the **Asset Table toggleable too** (remove `alwaysVisible: true` from registry). Update `src/lib/widgetConfig.ts` to add `description` field to `WidgetDefinition`. Update `WidgetConfigurator.tsx` to render gallery-style cards instead of a flat switch list. Update tests accordingly.

  **Files to modify:**
  - `src/lib/widgetConfig.ts` — Add `description: string` to `WidgetDefinition`, add descriptions for all 8 widgets, set `asset-table.alwaysVisible = false`
  - `src/lib/widgetConfig.test.ts` — Update test for alwaysVisible count
  - `src/components/dashboard/WidgetConfigurator.tsx` — Gallery layout with cards showing name, description, switch
  - `src/components/dashboard/WidgetConfigurator.test.tsx` — Update tests for new layout and asset-table inclusion
  - `src/routes/_authenticated/dashboard.tsx` — Wrap AssetTable in `isVisible("asset-table")` conditional
  - `e2e/dashboard.spec.ts` — Update E2E tests

  **Widget descriptions for the registry:**
  | Widget ID | Description |
  |-----------|------------|
  | `risk-trend-delta` | Change in at-risk assets compared to the previous time period |
  | `at-risk-pie-chart` | Breakdown of at-risk assets by property type |
  | `estimated-value` | Total estimated monetary value of all at-risk assets |
  | `properties-stats` | Risk trend line chart across all time periods |
  | `risk-heatmap-table` | Risk level matrix for every asset across all time periods |
  | `recent-activity` | Timeline of recent risk level changes across assets |
  | `map-preview` | Regional overview of at-risk asset locations |
  | `asset-table` | Full asset list with filtering, selection, and CRUD actions |

### Phase 3: World Map

#### Design Decisions
- **Map library:** MapLibre GL JS via `react-map-gl/maplibre`
- **Asset creation UX:** Right-side panel (shadcn Sheet) serves dual purpose — search results list AND asset creation form
- **Search → Add Asset:** User searches address via Nominatim, results appear in side panel, "Add Asset" button opens form pre-filled with lat/lon/geojson
- **Map Click → Add Asset:** Clicking map places temporary pin, side panel opens with creation form pre-filled with clicked coordinates (geojson = Point)
- **Tier gating:** Both search and map-click asset creation available to all tiers, capped by `getMaxAssets()` (free: 5, paid: unlimited). Upgrade prompt shown when at limit.
- **Permission gating:** Context-aware — personal accounts have full CRUD (no checks), org accounts use Clerk role-based permissions (`read:asset`, `create:asset`, `update:asset`, `delete:asset`)
- **Map CRUD scope:** Full CRUD on the map — view markers, add from search/click, edit via marker popup, delete via marker popup

#### Dependencies
- `maplibre-gl`, `react-map-gl`, `@turf/bbox`
- shadcn components: `sheet`, `badge`, `scroll-area`

#### File Structure
```
src/
  routes/_authenticated/map.tsx              # Route + orchestrator (rewrite)
  components/map/
    MapView.tsx                              # react-map-gl/maplibre wrapper
    MapSearchBar.tsx                         # Address search input (top-left overlay)
    MapDateButtons.tsx                       # 24h–5d toggle (top-right overlay)
    MapControls.tsx                          # Layer toggles + save default view (bottom-left)
    AssetMarkers.tsx                         # GeoJSON circle layer, risk-colored
    FloodMaskLayer.tsx                       # GeoJSON fill layer for flood masks
    MapSidePanel.tsx                         # Right sheet: search results OR asset form
    AssetCreateForm.tsx                      # Name, value, type, team fields (create + edit)
    AssetMarkerPopup.tsx                     # Popup on marker click: asset details + Edit/Delete actions
    SearchResultsList.tsx                    # Nominatim results with "Fly to" / "Add Asset"
  hooks/
    useMapDefaultView.ts                     # localStorage for default center/zoom
```

#### Key Flows

**Search → Add Asset:**
1. User types address in `MapSearchBar`, submits
2. `api.searchAddress()` called, results stored in state
3. Side panel opens in "search" mode showing `SearchResultsList`
4. Each result has "Fly to" (map pans) and "Add Asset" (switches panel to "create" mode with lat/lon/geojson pre-filled)

**Map Click → Add Asset:**
1. User clicks on the map
2. Temporary pin marker placed at click coordinates
3. Side panel opens in "create" mode with lat/lon pre-filled, geojson = Point
4. User fills form, submits → `api.addTenantAsset()` → invalidate assets query → pin removed

#### Component Details

| Component | Purpose |
|-----------|---------|
| `MapView` | `Map` from `react-map-gl/maplibre`, `onClick` handler, `NavigationControl`, renders child layers |
| `AssetMarkers` | Converts `TenantAsset[]` → GeoJSON FeatureCollection, circle layer with `circle-color` from `getRiskHexColor(risk[time])` |
| `FloodMaskLayer` | GeoJSON fill layer from `maskQueries.byTime(time)`, semi-transparent blue |
| `MapDateButtons` | Button group for `Time` values, active = `variant="default"` |
| `MapSearchBar` | `Input` + submit, calls `api.searchAddress()` |
| `MapControls` | Checkboxes for layer visibility, "Save as default view" button |
| `MapSidePanel` | shadcn `Sheet` (side="right"), switches between search results and create form |
| `AssetCreateForm` | Fields: name, value (£), type (select), team (optional select). Reused for create and edit. Uses `useMutation` for `addTenantAsset` / `updateTenantAsset` |
| `AssetMarkerPopup` | Shown on marker click. Displays asset name, type, value, risk. Edit/Delete buttons gated by `update:asset` / `delete:asset` (or `isPersonal`) |
| `SearchResultsList` | Maps `SearchAddressResult[]` to cards with display_name, type badge, action buttons |

#### Route Setup
- `validateSearch` for `lat`, `lon`, `zoom` query params (deep linking)
- View resolution: URL params → localStorage default → UK center fallback `{ lat: 53.5, lon: -1.5, zoom: 6 }`
- `onMoveEnd` syncs map position to URL search params

#### Tier & Permission Gating

**Two contexts, different behaviour:**

| Context | How it works |
|---------|-------------|
| **Personal** (`isPersonal === true`) | Full CRUD — no permission checks. User owns all their assets. Only tier limits apply (free: 5 assets max). |
| **Organisation** (`isPersonal === false`) | Role-based via Clerk org permissions. Each action gated by its respective permission. Admins (`org:admin`) bypass all checks. |

**Permission mapping on the map page:**

| Action | Permission required (org context) | UI element |
|--------|----------------------------------|-----------|
| View asset markers | `read:asset` | `AssetMarkers` layer visibility |
| Add asset (search or click) | `create:asset` | "Add Asset" buttons, map click handler |
| Edit asset (marker popup) | `update:asset` | "Edit" button in marker popup |
| Delete asset (marker popup) | `delete:asset` | "Delete" button in marker popup |

**Implementation pattern:**
```ts
const { isPersonal } = useTenant()
const { hasPermission } = usePermissions()
const canCreate = isPersonal || hasPermission("create:asset")
```

**Tier gating (applies to both contexts):**
- Before any "Add Asset": check `assets.length < getMaxAssets()`
- At limit → inline upgrade prompt instead of form

#### Implementation Order
1. Install deps (`maplibre-gl`, `react-map-gl`, `@turf/bbox`, shadcn sheet/badge/scroll-area)
2. `useMapDefaultView` hook
3. `MapView.tsx` — basic map with tile layer
4. `map.tsx` route — `validateSearch`, render MapView, wire query params
5. `AssetMarkers.tsx` — asset dots with risk coloring
6. `FloodMaskLayer.tsx` — mask overlay
7. `MapDateButtons.tsx` — time selector
8. `MapSearchBar.tsx` — Nominatim search
9. `MapSidePanel.tsx` + `SearchResultsList.tsx` + `AssetCreateForm.tsx`
10. `AssetMarkerPopup.tsx` — marker click with edit/delete
11. `MapControls.tsx` — layer toggles, save default view
12. Wire tier gating + permission checks throughout

#### Completed (session 3)

**Bugs found & fixed:**
- [x] **`import.meta.env.DEV` is `false` in TanStack Start/Nitro client** — Even in dev mode, the compiled client bundle has `{ DEV: false, MODE: "development", PROD: true }`. `useDemoData` was checking `import.meta.env.DEV` which was always `false`, so demo assets were never loaded. **Fix:** Changed to `import.meta.env.MODE === "development"` in `src/hooks/useDemoData.ts`.
- [x] **`@tanstack/devtools-vite` breaks react-map-gl Source/Layer** — The TanStack DevTools Vite plugin injects `data-tsd-source` props into every JSX element at build time. react-map-gl's `<Source>` component spreads all props (minus `id` and `children`) into `map.addSource()`. The extra `data-tsd-source` property fails MapLibre's style spec validation, silently preventing sources from being created. **Fix:** Added `injectSource.ignore` for react-map-gl components (`Source`, `Layer`, `Map`, `Popup`, `Marker`, `NavigationControl`) in `vite.config.ts`.
- [x] **Test infrastructure: `NODE_ENV=production` in shell** — Vitest inherited `NODE_ENV=production` from the shell, causing React's production build to load (no `act()`). All 198 component tests failed with `React.act is not a function`. **Fix:** Added `NODE_ENV=test` to `package.json` test script and `process.env.NODE_ENV = "test"` in `vitest.config.ts`.

**Features wired up:**
- [x] **Asset markers visible on map** — 8 demo asset circles with risk-based colors render correctly on UK map
- [x] **Marker click → popup with asset details** — `interactiveLayerIds` passed to `<Map>`, `handleMapClick` checks `event.features` for asset-markers layer. Clicking a marker opens `AssetMarkerPopup` with name, type, value, risk, and Edit/Delete buttons. Clicking empty map opens create form (existing behaviour preserved).
- [x] **MapView onClick signature** — Changed from `(lngLat: [number, number]) => void` to `(event: MapMouseEvent) => void` for richer click handling
- [x] **MapView interactiveLayerIds prop** — New optional prop passed through to react-map-gl `<Map>`

**Files modified:**
| File | Change |
|------|--------|
| `src/hooks/useDemoData.ts` | `import.meta.env.DEV` → `import.meta.env.MODE === "development"` |
| `vite.config.ts` | Added `injectSource.ignore` for react-map-gl components |
| `src/components/map/MapView.tsx` | onClick passes `MapMouseEvent`, added `interactiveLayerIds`, removed unused `styleLoaded` state |
| `src/routes/_authenticated/map.tsx` | `handleMapClick` detects marker clicks via `event.features`, sets `popupAsset` |
| `src/components/map/MapView.test.tsx` | Added `interactiveLayerIds` pass-through test |
| `src/test/__mocks__/react-map-gl-maplibre.tsx` | Added `onLoad` and `interactiveLayerIds` support |
| `vitest.config.ts` | Added `process.env.NODE_ENV = "test"` |
| `package.json` | Added `NODE_ENV=test` to test script |
| `e2e/map.spec.ts` | Added E2E tests for canvas rendering, date buttons count, marker click → popup |

**Test totals:** 294 unit tests (42 files), all passing

#### Gotchas Discovered
- **TanStack Start/Nitro `import.meta.env.DEV`** — Always `false` on client, even in dev. Use `import.meta.env.MODE === "development"` instead.
- **`@tanstack/devtools-vite` + react-map-gl** — The devtools plugin injects `data-tsd-source` into all JSX elements. This breaks any library component that spreads props into non-DOM APIs (like MapLibre's `addSource`). Must add those components to the `injectSource.ignore.components` list.
- **Vitest + `NODE_ENV`** — Vitest inherits `NODE_ENV` from the shell. If your shell has `NODE_ENV=production`, React loads its production build which lacks `act()`, breaking all component tests. Always set `NODE_ENV=test` explicitly.

#### Verification
- [x] Map renders with base tiles at default UK view
- [ ] Search address → results in side panel → "Fly to" pans map
- [ ] "Add Asset" from search result → form pre-filled → submit → marker appears
- [ ] Click map → temp pin + form → submit → marker appears
- [x] Date buttons toggle asset marker colors and flood mask
- [x] Layer toggles show/hide flood mask and assets
- [x] "Save as default view" persists across reloads
- [x] Deep link `?lat=51.5&lon=-0.1&zoom=12` loads correct position
- [ ] Free user at 5 assets → upgrade prompt shown
- [ ] **Personal context:** all CRUD actions available (no permission checks)
- [ ] **Org context, read-only role:** map visible, markers visible, add/edit/delete buttons hidden
- [ ] **Org context, create permission:** add buttons visible, edit/delete hidden
- [ ] **Org admin:** full CRUD (bypasses all permission checks)
- [x] Marker click → popup with asset details + edit/delete (when permitted)
- [ ] Edit asset from popup → side panel with pre-filled form → submit updates marker

#### Existing Files to Use
- `src/lib/api.ts` — `searchAddress`, `addTenantAsset`, `getMaskData`, `getTenantAssets`
- `src/lib/queries.ts` — `assetQueries.list()`, `maskQueries.byTime()`
- `src/lib/domain.ts` — `TenantAsset`, `SearchAddressResult`, `Time`
- `src/lib/utils.ts` — `getRiskHexColor()`, `cn()`
- `src/hooks/usePlan.ts` — `getMaxAssets()`, `hasFeature()`
- `src/hooks/usePermissions.ts` — `hasPermission()`, `isAdmin`
- `src/hooks/useTenant.ts` — `tenant`, `isPersonal` (determines permission context)

### Phase 4: Settings
- [ ] `src/routes/_authenticated/settings.tsx` — already has sidebar layout with Users/Teams/Roles links, needs permission gating per menu item
- [ ] `src/routes/_authenticated/settings/users.tsx` — TanStack Table, columns: checkbox, username, roles, enabled, status, created. Inline role editing.
- [ ] `src/routes/_authenticated/settings/teams.tsx` — TanStack Table, columns: name, description, members, created. Member management.
- [ ] `src/routes/_authenticated/settings/roles.tsx` — May be unnecessary if fully using Clerk roles (consider removing or repurposing as a Clerk roles viewer)
- [ ] Modals: `AddUserModal`, `DeleteUsersModal`, `AddTeamModal`, `DeleteTeamModal`
- [ ] **Deps to install:** `sonner` (toast notifications)

### Cleanup & Polish
- [ ] Remove unused demo files (`src/components/index.ts`, storybook config, demo data files in `src/data/`)
- [ ] Remove unused deps from `package.json` (drizzle, storybook, sentry — if not needed)
- [ ] Add proper error boundaries
- [ ] Fix pre-existing drizzle config type error (or remove drizzle if not needed)

---

## Key Reference Files (old repo)

Old repo: `/Users/joeprice/Documents/personal/fluvialycs/frontend/src/`

| Old file | What it contains | New equivalent |
|----------|-----------------|----------------|
| `routes/Dashboard/index.tsx` | Dashboard layout, 3-col grid, metrics cards, data fetching | `routes/_authenticated/dashboard.tsx` |
| `routes/Dashboard/AssetTable/index.tsx` | MUI Table with risk dropdown, selection, actions | `components/dashboard/AssetTable.tsx` |
| `routes/Dashboard/widgets/PieChartWidget/index.tsx` | MUI X Charts pie chart | `components/dashboard/AtRiskPieChart.tsx` |
| `routes/WorldMap/index.tsx` | Map page, layer state, date buttons, query params | `routes/_authenticated/map.tsx` |
| `routes/WorldMap/Map/index.tsx` | Leaflet map, TileLayer, markers, GeoJSON | `components/map/MapView.tsx` |
| `routes/WorldMap/Controls/index.tsx` | Search + layer toggles overlay | `components/map/MapControls.tsx` |
| `routes/WorldMap/Controls/Search/` | Address search form + results | `components/map/SearchControl.tsx` |
| `routes/WorldMap/DateButtons/index.tsx` | 24h-5d button row | `components/map/DateButtons.tsx` |
| `routes/Settings/index.tsx` | Settings layout with drawer nav | `routes/_authenticated/settings.tsx` |
| `routes/Settings/Users/index.tsx` | Users table with role editing | `routes/_authenticated/settings/users.tsx` |
| `routes/Settings/Teams/index.tsx` | Teams table with member management | `routes/_authenticated/settings/teams.tsx` |
| `routes/Settings/Roles/index.tsx` | Roles table with permission chips | May not be needed (Clerk manages roles) |
| `components/modals/` | All modal implementations (Add/Delete for assets, users, roles, teams) | `components/modals/` |
| `services/api.ts` | Axios API client (all endpoints) | Already ported to `lib/api.ts` |
| `domain.ts` | TypeScript types | Already ported to `lib/domain.ts` |
| `utils.ts` | Risk markers, date helpers, file parsing | Already ported to `lib/utils.ts` |
| `hooks/usePermissions.ts` | Cognito-based permissions | Replaced with Clerk-based `hooks/usePermissions.ts` |
| `hooks/useLocalStorage.ts` | localStorage hook | Already ported to `hooks/useLocalStorage.ts` |
| `config.ts` | Tenant extraction from subdomain | Replaced with Clerk Organizations via `hooks/useTenant.ts` |
| `theme.ts` | MUI theme (`#00199F`, Chakra Petch) | Applied in `styles.css` and Clerk `appearance` props |
