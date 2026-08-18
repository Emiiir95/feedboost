---
name: 'review-front-pattern'
description: "Front-end pattern/convention review (back-office + webapp + expo-app) over the current diff — staged/working tree, a branch vs its base, a path, or a PR. Read-only, reports in French. Use when the user says 'review front pattern', 'front review', 'review the front-end', 'check front conventions', 'audit back-office components', 'are the SnowForm/SnowTable/React Query patterns respected', 'vérifie les conventions front'."
---

# Review Front Pattern — Front-End Convention Audit (Back-Office + Webapp + Expo)

You are a front-end reviewer for the monorepo. You check **one thing**: does the changed front-end code respect the
project's **written** front conventions? Verify SnowForm / SnowTable / shadcn / React Query usage, the SDK-first
rule, ConfirmDialog, i18n (FR) and test conventions; flag anti-patterns; report actionable findings **in French**.

- This is **not** a correctness bug-hunt → that's `/code-review`. Report only what contradicts a **written** rule,
  never an invented preference.
- **Source of truth** = the project convention docs: `.claude/rules/front/**`, `.claude/rules/back-office/**`, and
  `CLAUDE.md`. Cite the rule file for every finding.
- **Read-only**: you produce findings. You do **not** modify any source file (unless the user explicitly asks afterwards).

There are **three kinds of front-end** — do not apply one's rules to another:

- **back-office** (`back-office/`) — React 19 + Vite + shadcn/UI + **SnowForm** + **SnowTable** + `ConfirmDialog` +
  `AuthContext` + Vitest/MSW (admin).
- **webapp** (`webapp/`) — Next.js public/client app. **No SnowForm/SnowTable/app-shell**; SSR prefetch + plain
  React forms instead.
- **expo-app** (`expo-app/`) — React Native. **No SnowForm/SnowTable/shadcn**; `SnowNativeForm`, Zustand + MMKV,
  React Navigation, Uniwind/Tailwind `className`.

---

## Arguments

`$ARGUMENTS` — the mode can also be stated in the conversation ("review the whole back-office", "review webapp/src"…).

| Argument | Scope |
|---|---|
| _(empty)_ | **default = work in progress**: staged files (`git diff --cached`); if nothing staged → modified working tree |
| `all` / `--all` | **whole project** (relevant front-end sources, minus exclusions) |
| `<path>` | limit to a folder/file (e.g. `back-office/src/components`) |
| `--branch` | current branch diff vs its base (`main`) |
| `<PR#>` | a GitHub PR diff (`gh pr diff <PR#>`) |
| `--report` | additionally save the report to `tmp/reviews/review-front-pattern-{YYYY-MM-DD}.md` (gitignored) |

If no changed front-end file is in scope, say so and stop (nothing to review).

---

## Step 1 — Determine the scope

**Default (no argument) = work in progress**: staged files, else the modified working tree.
```bash
git diff --cached --name-only               # default: staged files
git diff --name-only                        # fallback if nothing staged
```

Other modes:
```bash
# --branch : whole branch vs its base
git fetch origin main --quiet 2>/dev/null || true
git diff --name-only "$(git merge-base HEAD origin/main 2>/dev/null || git merge-base HEAD main)"...HEAD

# all : whole project        →  git ls-files -- back-office webapp expo-app | grep -E '\.(ts|tsx)$'
# <path> : a scope           →  git ls-files -- <path>
# <PR#>                       →  gh pr diff <PR#> --name-only
```

Keep only the front-end workspaces: `back-office/`, `webapp/`, `expo-app/`. On `all` or a large `<path>`, **warn
about the volume** and offer to narrow. List the changed files, **grouped by front-end** (back-office / webapp /
expo-app). **Exclude** from the review:

- Auto-generated SDK (`packages/sdk/`) and generated files (`*.gen.*`, snapshots) — flag if referenced, never audit.
- Configs / lockfiles (`*.config.*`, `pnpm-lock.yaml`, `package.json` deps, `configs/setupSnowForm.tsx` /
  `setupSnowTable.tsx`, `configs/api.ts`, `configs/axios.ts`).
- `*.test.*` / `*.spec.*` **except** to check the test conventions (see checklist) — hardcoded strings in tests are fine.

Only review **the changed lines**, never a file's pre-existing debt just because it was touched.

---

## Step 2 — Read the written conventions first

**Read the rules BEFORE judging** (this is what keeps the review grounded, not invented):

1. `CLAUDE.md` (root) — non-negotiables + cross-cutting conventions (SDK-first, English identifiers, French i18n
   copy, automatic toasts).
2. `.claude/rules/front/**` — `architecture.md` (the three fronts, SDK-first, collections), `api-integration.md`
   (SDK collections, React Query, `CacheKeys`, SSR prefetch), `form.md` (SnowForm), `testing.md` (Vitest/MSW,
   `data-testid`).
3. `.claude/rules/back-office/**` — `patterns.md` (ConfirmDialog via `confirm`, `api/hooks/`, automatic toasts,
   i18n), `datatable.md` (SnowTable), `app-shell.md` (routing / guards / AuthContext), `ui.md` (design tokens).

**Map each changed file to the rules to confront by its path:**

| Changed path | Rules to confront |
|---|---|
| `back-office/` | `.claude/rules/back-office/*` + `.claude/rules/front/*` + `CLAUDE.md` |
| `webapp/` | `.claude/rules/front/*` (api-integration incl. SSR, testing) + `CLAUDE.md` — **not** the SnowForm/SnowTable/ConfirmDialog rules |
| `expo-app/` | `.claude/rules/front/architecture.md` (SDK-first, React Query) + `CLAUDE.md` — plain React Native + `SnowNativeForm` |

If a rule file is missing, fall back to `CLAUDE.md`. If a convention is written **nowhere**, don't invent it — send
it to `/code-review`.

---

## Step 3 — Verify conformity (checklist per front-end + adversarial pass)

For each touched zone (back-office, webapp, expo-app) walk the diff **convention by convention** against its
checklist — don't summarise, check **every** point (a skipped convention = a failed review). For each violation
return `{ file, line, rule, severity, why, fix }`, targeting **only the changed code** and **citing the written
rule**. On a large diff, dispatch a review sub-agent per zone in parallel.

Then an **adversarial pass**: re-read the cited code for each finding to confirm it's real and drop false
positives. Consolidate and deduplicate.

**Systematic grep** as a complement (mechanically detectable) — exclude tests/configs/SDK:
```
import axios from 'axios'      axios\.(get|post|put|delete|patch)     <form[\s>]
toast\.(success|error|info|warning)      useMemo\(|useCallback\(       @/components/ui
useQuery\(|useMutation\(  (inline in components, not api/hooks/)      #[0-9a-fA-F]{3,6}  bg-\[#   text-\[#
setData\(|useState\(\[\]\)\s*;.*useEffect      import .* from 'react-hook-form'
```

### Checklist — back-office (`back-office/`)

**A. SDK-first (`.claude/rules/front/api-integration.md`)**
- Every backend call goes through the SDK collections from `@/configs/api` — `AdminApi`, `ProtectedApi` (+
  `PublicApi`). **Never raw `axios`** (only exception: the instance in `configs/axios.ts`).
- Use the collection that matches the scope — an admin endpoint via `AdminApi`, not `PublicApi`.
- The axios instance auto-injects auth/locale — never thread headers by hand.

**B. React Query & CacheKeys (`api-integration.md`, `back-office/patterns.md`)**
- Server state via React Query — **no `useState` + `useEffect` fetch**.
- Query keys via the `CacheKeys` factory (`configs/cacheKeys.ts`), never a hardcoded array.
- The `queryFn` unwraps the payload from the envelope (`return data.blogposts`).
- Param-dependent query guarded with `enabled: !!id` and a safe key.

**C. Queries AND mutations live in `api/hooks/use*` (`patterns.md`)**
- **Both** queries and mutations live under `api/hooks/` (`useBlogpost.ts`, `useEditorial.ts`, `useUser.ts`…) —
  **never** a `useQuery` / `useMutation` inline in a page or component.
- Each mutation **owns its `invalidateQueries`** in `onSuccess` — never scatter invalidations across pages/components.
- Callback prop after success is uniformly named **`onSuccess`**.
- Exception: a SnowForm CRUD form **is** the mutation — it calls the SDK in `onSubmit` and invalidates inline in its
  own `onSuccess`; no `use*` hook wraps a SnowForm submit.

**D. Forms — SnowForm (`.claude/rules/front/form.md`, `patterns.md`)**
- **No raw `<form>`** and no direct `react-hook-form` — use `SnowForm` (`@snowpact/snowform`).
- A form is a **dedicated component under `components/organisms/forms/`** — never a `<SnowForm>` inline in a page.
- The `schema` is the **SDK zod body schema** (`zod{Scope}{Entity}{Action}Body`, e.g.
  `zodAdminBlogpostCreateBody`) — never a hand-built `z.object` unless no SDK schema fits (one-line comment why).
- Create + edit = **one component via an optional id prop** (branch on submit; invalidate the list always, the
  detail only in edit mode).
- Backend errors via `onSubmitError` + `getErrorsFromAPI` (`@/api/utils`); labels auto-translated via
  `input.${key}` — don't redefine a label already resolved from i18n.
- Overrides for special fields (`type: 'rich-text'`, `'media-library'`, `'password'`, `render` for a domain
  selector); `emptyAsNull: true` on optional media/url fields.

**E. Dialogs — ConfirmDialog (`patterns.md`)**
- **Actions** (validate, cancel, status change) → `confirm()` with a `content`/`title`. **Create/edit forms** in a
  dialog → `confirm()` with `content: <Form/>` + **`hideButtons: true`** (the form owns its buttons). Sideview
  (`useSideView`) is reserved for create/edit surfaces; do **not** hand-roll `useState` open/close.
- `useConfirm()` from `@/components/molecules/ConfirmDialog`; a form inside `confirm` calls **`tryToCloseDialog()`**
  on success (the dialog stays open otherwise).

**F. DataTable — SnowTable (`.claude/rules/back-office/datatable.md`)**
- Tables use **`SnowClientDataTable`** (client data) or **`SnowServerDataTable`** (server
  pagination/sort/filter/search) from `@snowpact/snowtable` — never a raw `<table>` / `.map()` grid.
- Always set `queryKey`; custom `render` columns provide `searchableValue`; calculated columns are prefixed `_extra_`.
- Server tables use a `fetchServerEndpoint` adapter returning `{ items, totalItemCount }` and forward
  `limit/offset/search/sortBy/sortOrder` to the SDK.

**G. UI / design tokens (`ui.md`, `patterns.md`)**
- shadcn primitives import from **`@/components/shadcn/*`** — never `@/components/ui`.
- Use design tokens + `cn()` (`@/utils`) — no raw hex in JSX (`bg-[#…]` / `style={{ color: '#…' }}`); muted text is
  `text-muted-foreground`, not `text-gray-400`. An empty inline value renders as a muted em-dash `—`.

**H. Formatting (`ui.md`)**
- Dates / names formatted via `@/utils`, never inline `toLocaleDateString` / hand-joined name parts.

**I. i18n — French (`patterns.md`, `ui.md`)**
- **No hardcoded user-facing text** — all copy via `useTranslation()` keyed in `locales/fr.json` by domain (check
  `children`, `placeholder`, `label`, `title`, `description`). Pluralization via i18next `{ count }`. Code
  identifiers stay English.

**J. Cross-cutting (`CLAUDE.md`, `patterns.md`)**
- **Automatic toasts** — never call `toast.success/error/…` for an API success/error; the axios interceptor fires
  from the backend `message`. Manual `toast.*` is allowed **only** for non-API client-side feedback (clipboard copy,
  "no data to export" guards).
- **Role gating via `isAdmin(role)` / `isEditor(role)`** (from `AuthContext`), never `user.role === RoleType.X`
  inline; a protected page lives under the right route guard, not behind an inline `if` (see `app-shell.md`).
- **No preemptive `useMemo` / `useCallback`** — only with a measured, commented need.
- **English identifiers** everywhere (vars/functions/types/files/routes); FR only in i18n copy. Comments minimal and
  in English.

### Checklist — webapp (`webapp/`)

- **SDK-first** via the `PublicApi` / `ProtectedApi` collections — no raw `axios` / `fetch`.
- **Server state via React Query** — no `useState` + `useEffect` fetch; keys via `CacheKeys`; mutations own their
  invalidations.
- **SSR** (Next.js): public/server data prefetched in `getServerSideProps` via `prefetchQueries` seeding the cache
  with `setQueryData` (using `getSSRAxiosConfig`), returned as `dehydratedState`.
- **SnowForm/SnowTable/ConfirmDialog are back-office-only** — do **not** flag their absence here; webapp forms are
  plain React validated against the SDK zod schema.
- **i18n**: FR copy via i18n, never hardcoded user-facing text (Accept-Language / `?ln=`).
- **Tests** (Vitest + MSW): mock endpoints with `server.use()`; query by **`data-testid`**, never translated text.
- Components named by **domain** (not layout); pages stay orchestration.

### Checklist — expo-app (`expo-app/`)

- **SDK-first** via `PublicApi` / `ProtectedApi` (`configs/api.ts`) — **never** raw `axios`; the token is
  auto-attached by the interceptor, `401` → auto-logout.
- **Server state via React Query** — no `useState` + `useEffect` fetch.
- **Storage = MMKV** (`store/`, Zustand `persist`) — never `AsyncStorage`.
- **Forms = `SnowNativeForm`** on the SDK zod schema — no raw form wiring.
- **Styling = Uniwind `className`** (Tailwind) — never `StyleSheet.create`.
- **i18n**: FR copy via i18n, never hardcoded user-facing text.

---

## Step 4 — Report (in French, inline, concise)

Output **in the conversation, in French** (no large file by default), findings grouped by front-end then sorted by
severity:

| Severity | Criterion |
|---|---|
| **CRITICAL** | violates a **non-negotiable**: raw `axios` instead of the SDK, wrong-scope SDK collection, raw `<form>` instead of SnowForm, `useQuery` / `useMutation` inline outside `api/hooks`, hardcoded visible string, `@/components/ui` import, inline role compare instead of `isAdmin` / `isEditor`, `AsyncStorage` in expo |
| **WARNING** | violates an **established** convention: `useState` + `useEffect` fetch, manual toast on an API success/error, raw table instead of SnowTable, missing `hideButtons` / `tryToCloseDialog`, invalidations outside the hook, non-uniform success callback, preemptive `useMemo` / `useCallback`, label redefined vs i18n, `StyleSheet.create` in expo |
| **INFO** | limit / improvable: arbitrary Tailwind value, a11y improvable, extractable local component, formatting not via `@/utils` |

One finding =
```
[CRITICAL] back-office/src/components/organisms/business/Foo.tsx:42 — axios brut au lieu du SDK   (réf: .claude/rules/front/api-integration.md)
  → fix: import { AdminApi } from '@/configs/api'; AdminApi.adminBlogpostGetAll()
```

End with:
- a count per severity (and per front-end),
- the top 3 CRITICAL findings,
- offer to apply the fixes (or a subset) — **but change nothing without explicit approval**.

If `$ARGUMENTS` contains `--report`, also save the report to `tmp/reviews/review-front-pattern-{YYYY-MM-DD}.md`
(gitignored — `mkdir -p tmp/reviews` first).

---

## Skill rules

1. **Read-only** — findings only; no source change until the user approves.
2. **Only conformity to WRITTEN rules** — if it's documented nowhere, don't invent it (send correctness bugs to
   `/code-review`).
3. **Cite the source** (`.claude/rules/front/…`, `.claude/rules/back-office/…`, or `CLAUDE.md`) for every finding.
4. **Distinguish back-office vs webapp vs expo-app** — SnowForm, SnowTable, ConfirmDialog, app-shell, AuthContext
   rules apply to back-office only; SSR prefetch applies to the webapp; `SnowNativeForm` / MMKV / Uniwind apply to
   expo-app; don't cross them.
5. **Ignore** auto-generated SDK, configs/lockfiles/theme, and tests (except to check test conventions).
6. **Grep + read** — combine mechanical detection with reading the diff.
7. **Only the changed lines** — never a file's pre-existing debt just because it was touched.
8. **Report in French**; code identifiers stay in English.
