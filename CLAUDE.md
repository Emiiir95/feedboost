# CLAUDE.md — Feedboost

Clean-Architecture platform template: a Hono backend (single-schema Postgres) + a React/Vite back-office +
a Next.js public webapp + an Expo (React Native) app + an Orval-generated TypeScript SDK. pnpm monorepo.

## Monorepo

Run root-level pnpm scripts from the repo ROOT. Per-workspace scripts via aliases: `pnpm be|bo|wa|ea|sdk <script>`.

| Path | Stack | Dev |
|------|-------|-----|
| `backend/` | Hono + TypeORM (Postgres), Clean Architecture, PgBoss queues | `pnpm dev:be` |
| `back-office/` | React 19 + Vite + Vitest, SnowForm/SnowTable, shadcn/Tailwind, i18n | `pnpm dev:bo` |
| `webapp/` | Next.js 16 (Pages Router) — public site, SSR, i18n (fr/en) | `pnpm dev:wa` |
| `expo-app/` | Expo 55 + React Native — mobile app, Zustand/MMKV, SnowNativeForm | `pnpm dev:ea` |
| `packages/sdk/` | `@packages/sdk` — Orval-generated TS client (axios + zod) | `pnpm generate-sdk` |

**SDK:** regenerate with `pnpm generate-sdk` (backend emits `openapi.json` → Orval regenerates the client) after
ANY backend route/schema change. Never hand-edit the generated client. In the front never call axios directly —
use the SDK; form Zod schemas come from the SDK (`zodXxxBody`), never hand-built.

## Architecture

**Backend** (`backend/src/`) — flat Clean Architecture, dependency direction
`domain → application → adapters (+ infrastructure) → entrypoints`:
`domain/` (entities + interfaces, no deps) · `application/` (use cases + errors + i18n) · `adapters/`
(repository impls + external services) · `infrastructure/` (database, storage, mailer, pgboss…) ·
`entrypoints/` (API routes, serializers, middlewares, workers) · `configuration/di/`. Single Postgres schema
`public`; entities `User/UserToken/Blogpost/Editorial/Picture/WebsiteInformation`; routes `admin/protected/public`.
Details → `.claude/rules/backend/architecture.md`.

**Front** (back-office + webapp + expo) — **SDK-first**: every backend call goes through `@packages/sdk`, never
raw axios. Server state via React Query (`CacheKeys` factory); queries AND mutations live in `api/hooks/use*` and
own their invalidations. Back-office forms use **SnowForm**, tables use **SnowTable** (`@snowpact/snowform`,
`@snowpact/snowtable`). Details → `.claude/rules/front/architecture.md`.

## Commands

```bash
pnpm bootstrap                       # first setup: Docker up, env, install, migrate, SDK (Docker required)
pnpm dev:be | dev:bo | dev:wa | dev:ea
pnpm dev:be-queue-consumer           # PgBoss queue worker
pnpm test:be                         # (:unit | :integration)
pnpm test:bo                         # back-office (Vitest + MSW)
pnpm typecheck                       # (:be | :bo | :wa)
pnpm build:be | build:bo | build:wa
pnpm start:database                  # Postgres + Adminer (Docker)
pnpm migration:run | migration:generate <path> | fixtures:load
pnpm generate-sdk
```

**Validation gates — run before declaring work done:**

```bash
pnpm test:be && pnpm build:be                       # backend
pnpm test:bo && pnpm typecheck:bo && pnpm build:bo  # back-office
pnpm typecheck:wa && pnpm build:wa                  # webapp
```

## Release

Automated with **release-please** (`.github/workflows/release-please.yml`; config `release-please-config.json` +
state `.release-please-manifest.json`). It watches `main` and keeps one standing **Release PR** — version bump on
the root `package.json` + `CHANGELOG.md`, computed from Conventional Commit types (see [Non-negotiables](#non-negotiables)).
Tags keep the `v` prefix, single root release. Merging the Release PR creates the tag + GitHub Release (release
only — deploy stays separate). Never create release tags by hand.

## Non-negotiables

- **IMPORTANT — Never auto-commit, push, or force.** Commit only on explicit request; the user reviews first.
- **Commits MUST follow Conventional Commits** (`type(scope): subject`, English, one line) — release-please derives
  the next version + `CHANGELOG.md` from commit types on `main`. `feat:` → minor, `fix:` → patch, `feat!:`/`fix!:`
  or a `BREAKING CHANGE:` footer → major; `chore:`/`perf:`/`refactor:`/`docs:`/`test:`/`ci:`/`build:`/`style:` bump
  **nothing** on their own (so a real prod fix ships as `fix:`, never `chore:`/`perf:`). PRs are **squash-merged** →
  the **PR title is the commit that lands** (enforced by the `pr-title` CI job), so it must be conventional.
- **English identifiers everywhere in code** (vars, functions, types, files, DB columns, routes). Human languages
  are reserved for i18n user-facing copy.
- **Clean Architecture** dependency direction (above). Authorization lives in entrypoints/middleware, never in use
  cases. No business logic in entrypoints (Zod-validate + call use case). Use cases **throw `AppError`** (no `Result`).
- **Backend mutations must return a `message`** (`successResponse` + `jsonSuccessResponse`) — the back-office
  success toast (axios interceptor) fires only when a `message` is present. Toasts are automatic — never `toast.*` by hand.
- New backend env var → add in 3 places: `envConfig.interface.ts`, `envConfig.ts` (Zod), `.env`.
- **Snowpact internal libs (SnowForm, SnowTable):** never CSS/JS-hack around a lib bug in consumer code — locate the
  bug in the lib source and write a handoff; the human links/releases the fix.

## Conventions

- **Comments:** English, 1–3 lines, describe the code's current intent/invariant — never diff history or ticket refs.
- Avoid preemptive `useMemo`/`useCallback` — add only for a measured need.
- Front tests query by `data-testid` (the i18n mock returns keys, so never assert translated text).

## Rulebooks (read the matching file on demand for the task at hand)

- **Backend** `.claude/rules/backend/` — `architecture`, `endpoints`, `database` (schema/migrations),
  `authorization`, `error-handling`, `serializers`, `search-endpoints`, `testing`, `quality-gates`, `commands`,
  `emails`, `queues`.
- **Back-office** `.claude/rules/back-office/` — `patterns` (forms + `api/hooks/use*`, ConfirmDialog, invalidations,
  i18n), `datatable` (SnowClient/ServerDataTable), `app-shell` (routing, guards, AuthContext, URL state), `ui`
  (shadcn, Tailwind tokens, status badges).
- **Front** (back-office + webapp + expo) `.claude/rules/front/` — `architecture`, `api-integration` (SDK, React
  Query, CacheKeys, SSR), `form` (SnowForm), `testing` (Vitest/MSW, query by `data-testid`), `seo` (webapp:
  canonical/hreflang, JSON-LD, sitemap/robots).
- **Expo** `.claude/expo/commands.md` — Expo/React Native app (commands, navigation, SnowNativeForm, MMKV/Zustand).
- **Guides** `.claude/rules/guides/` — `i18n-quick-reference`.
- **Core** `.claude/core/` — `critical-rules`, `monorepo-structure` (workspace layout, execute-from-root).

**Commands** (`.claude/commands/`): `/review-project-pattern` (orchestrates `/review-back-pattern` +
`/review-front-pattern`), `/review-product-design` (UX/intent), `/email-template` (Postmark templates).

---

**Node.js requirement:** >= 24 (backend/sdk >= 20)
