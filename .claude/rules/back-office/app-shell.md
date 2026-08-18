---
paths: ["back-office/**"]
---

# Back-Office App Shell — routing, session, page layout

The back-office is one React 19 + Vite SPA (the admin panel). It is **single-app, role-gated** — there is no
tenant/module switching. Access is entirely a function of the current user's `role` (`ADMIN` / `EDITOR` / `USER`),
enforced in the front by route guards that mirror the backend router scopes (`admin` / `editor` / `protected`).

## Routing & guards

Routes live in `containers/router/Router.tsx`, grouped under **guard wrappers** (`<Route element={<Guard/>}>` with
pages as nested children). The guard layers:

| Guard | Checks | Wraps |
|-------|--------|-------|
| `PublicRoute` (`redirectIfLogged` on `/login`) | unauthenticated; redirects logged users to `/` | `pages/public/` in `PublicLayout` |
| `ProtectedDashboardRoute` (`authorizedRoles?`, `noLayout?`) | auth + `user.role ∈ authorizedRoles` (default `[ADMIN, EDITOR]`) | `DashboardLayout` (or a bare `Outlet` when `noLayout`) |

`ProtectedDashboardRoute` shape, in order: `!isReady → <TopLoadingBar/>` · `!user → <Navigate to="/login"/>` ·
`authorizedRoles && !authorizedRoles.includes(user.role) → clearUser() + <Navigate to="/login?notAdmin"/>` (the
`?notAdmin` flag is consumed by `AuthPage` to show "this account has no admin access") · else
`<DashboardLayout><Outlet/></DashboardLayout>`. Fine-grained sections just narrow `authorizedRoles`
(`[ADMIN, EDITOR]` for `blogpost` / `media-library`, `[ADMIN]` for everything else).

Add a protected page **under the matching `ProtectedDashboardRoute` with the right `authorizedRoles`** — never with
an inline `if (!isAdmin) return` in the page body. Route paths are **English kebab-case** (`/blogpost`,
`/media-library`, `/website-settings`); sidebar labels stay FR via i18n. Unknown paths `<Navigate to="/" replace/>`.

## Session (single AuthContext)

There is **one** context — no org/tenant context. Provider order in `App.tsx`:
`QueryClientProvider → BrowserRouter → AuthProvider → ConfirmDialogProvider → Router`. Read auth via
`useAuthContext()` — never re-decode the JWT or re-read cookies in a page.

- `useAuthContext()` → `{ user, isReady, saveToken, clearUser }`. `user: { userId, email, role }` is decoded from
  the `at` cookie with `jwtDecode` at first render (no `/me` call). `isReady` guards the first paint while the
  cookie is read. `at` / `rt` tokens live in cookies (`js-cookie`).
- **Roles** are a JWT string: `RoleType.ADMIN | EDITOR | USER` (`configs/constants.ts`). There is no admin boolean;
  the mandated gate is the pure role helpers **`isAdmin(role)` / `isEditor(role)`** (exported from `AuthContext.tsx`).
  **Always call these helpers — never compare `user?.role === RoleType.X` inline** (guards, pages, and
  `Status*` / badge components alike). Only the `authorizedRoles: [RoleType.ADMIN]` arrays in the `menu.ts` config
  stay as literal data (declarative menu metadata, not a runtime check).
- `clearUser()` removes both cookies, calls **`queryClient.removeQueries()`** (full cache wipe), and navigates to
  `/login`. The axios refresh-error handler (configured once in `AuthProvider`) calls `clearUser` on a failed refresh.

## Page shell: `DashboardPageLayout`

Every authenticated page returns **`<DashboardPageLayout>`** (`components/templates/`) as its root — pages never
render their own `TopBar` / header. Props: `title`, `topActions?: ReactNode[] | null` (right-aligned buttons),
`backTo` (back arrow), `sideView` / `sideViewTitle` / `sideViewSize` / `onCloseSideView` (right drawer), `className`
(scroll body).

- **List page** = `title` + a `topActions` button opening a create/edit `SideView` (via `useSideView`) or a
  `confirm()` action, then a `SnowTable`.
- **Detail page** = read the id with `useParams`, fetch via an inline `useQuery` keyed by `CacheKeys.X(id!)`
  (`enabled: !!id`); pass `topActions` only once loaded so no ghost bar flashes. Only mutations become `use*` hooks.
- **Back**: `TopBar` calls `goBackOrFallback(navigate, backTo)` (`utils/navigation.ts`) — uses `history.state.idx`
  to `navigate(-1)` (preserving the filtered list + query string) when there is in-app history, else `backTo`.
- **Convention to preserve**: user-facing copy is **FR** i18n keys (`react-i18next`); all code identifiers are English.

## URL search-params as page state

List filters / pagination / sort persist in the query string via `SnowTable`'s server mode
(`dt_filters=key:v1,v2|key2:v3`, etc.), so reload and back-nav keep the view. A page reads them with
`useSearchParams` and feeds them back into dependent work — e.g. a list page parses `dt_filters` for a `status`
filter to scope a companion action to the visible rows. When you add page-level view state (active tab, date
range), prefer the query string over `useState` and embed every filter in the React Query key so a change refetches.

Write with the **functional updater** so sibling params survive the change — never rebuild the whole
`URLSearchParams`:

```typescript
setSearchParams(prev => { prev.set('tab', id); return prev; });
```

Extract shared readers into a `useUrl*` hook that returns the UI value **and** the backend-ready value in one shot
(e.g. a `useUrlDateRange` reading `?dateFrom&dateTo` as `yyyy-MM-dd` for the pickers plus whole-day ISO bounds for
the SDK query) so every page parses the same param the same way.

## Sidebar & navigation

`DashboardLayout` renders `AppSidebar` from a single `menu.ts` returning `GroupedNavItem[]`; every item carries
`authorizedRoles: RoleType[]`, and `filterMenuByRole` drops items the current role can't see. `NavUser` (bottom)
logs out via `clearUser`. An `env-{env}` body/root class off production may tint the sidebar. Add a nav entry by
appending an item to `menu.ts` with its `authorizedRoles`.
