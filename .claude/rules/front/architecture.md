---
paths: ["back-office/**","webapp/**","expo-app/**"]
---

# Front Architecture & Philosophy

The mental model shared by the three front apps: the admin **`back-office`** (React 19 + Vite SPA), the public
**`webapp`** (Next.js, SSR/CSR), and the **`expo-app`** (React Native). This is the overview + map; deep dives live
in `api-integration.md`, `form.md`, `testing.md`, and `.claude/rules/back-office/*`.

## SDK-first — never raw axios

Every backend call goes through the generated SDK (`@packages/sdk`). The SDK is produced from the backend's OpenAPI
spec by Orval (`pnpm generate-sdk`) — regenerate after ANY backend route/schema change, and never hand-edit the
generated client. It is the single source of truth shared by every front. → `api-integration.md`.

## Three collections, one per scope

The SDK exposes one collection per scope — `getAdminApiCollection`, `getProtectedApiCollection`,
`getPublicApiCollection` — each bound to axios once in `configs/api.ts` (`AdminApi`, `ProtectedApi`, `PublicApi`).
`AdminApi` responses are FR admin payloads; `PublicApi` responses are the public surface (translated copy, admin
aggregates omitted). Pick the collection for the scope you are in: the **back-office** uses `AdminApi` (+
`ProtectedApi`); the **webapp** and **expo-app** use `PublicApi` / `ProtectedApi`. Method names follow
`{scope}{Entity}{Action}` (`adminBlogpostGetAll`, `publicBlogpostGetOne`).

## Forms & validation come from the SDK

Form Zod schemas are the SDK-emitted `zod{Scope}{Entity}{Action}Body` schemas (`zodAdminBlogpostCreateBody`, …),
never hand-built. In the **back-office** forms are built with **SnowForm** (`@snowpact/snowform`) on top of that
schema; a form is a dedicated component under `components/organisms/forms/` — pages compose it, never inline a
`SnowForm`. The **webapp** and **expo-app** use plain React forms (expo: `SnowNativeForm`) but still validate
against the SDK schema. → `form.md`.

## Server state = React Query

No `useEffect` + `useState` fetching. Queries and mutations go through React Query; keys via the `CacheKeys` factory
(`configs/cacheKeys.ts`) — never inline key arrays. **Mutations live in `api/hooks/use*` and own their
`invalidateQueries`** (in `onSuccess`) — never scatter invalidations across pages/components. The webapp prefetches
on the server (`getServerSideProps` + dehydrated state) then hydrates the same hooks. → `api-integration.md`,
`.claude/rules/back-office/patterns.md`.

## Internal Snowpact libs (SnowForm / SnowTable)

The back-office uses **SnowForm** (`@snowpact/snowform`) for forms and **SnowTable** (`@snowpact/snowtable`) for
tables — internal Snowpact libs. Never CSS/JS-hack around a lib bug in consumer code: fix it at the source. →
`form.md`, `.claude/rules/back-office/datatable.md`. These libs are **back-office-only** — do not expect them in the
webapp or expo-app.

## Components, dialogs, toasts

Atomic structure (`atoms / molecules / organisms / templates`, plus `shadcn`); name components by their **domain**,
not their layout. Split of intent in the back-office: **`ConfirmDialog`** (`confirm()`, `hideButtons` for
form-owned buttons) drives *actions* (validation, cancellation, status change); **`SideView`** (`useSideView`)
drives create/edit forms. Toasts are automatic via the axios interceptor (from the backend `message`) — never call
`toast.*` by hand for an API success/error. → `.claude/rules/back-office/patterns.md`.

## i18n

UI copy is **French** i18n (`locales/fr.json`, i18next); never hardcode user-facing text, and keep all code
identifiers English. Public endpoints may serve translated copy via `Accept-Language` / `?ln=`. Tests query
`data-testid`, never translated text. → `testing.md`.
