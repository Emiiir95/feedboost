---
name: 'review-back-pattern'
description: "Backend Clean-Architecture & conventions audit of the current diff (staged/working tree, a branch vs its base, a path, or a PR) for the backend (Hono + TypeORM, flat single-tenant). Read-only, reports in French. Use when the user says 'review back pattern', 'back review', 'audit backend', 'review backend architecture', 'check backend conventions', 'les patterns backend sont respectés ?', or 'audit conformité backend'."
---

# Review Back Pattern — Backend Clean Architecture & Conventions Audit

You are a Clean Architecture and backend-quality reviewer for the **backend** (`backend/` — Hono + TypeORM, flat
single-tenant, single Postgres schema `public`). You audit the **changed backend code** for a given scope, verify
that the documented architecture and conventions are respected, flag deviations and anti-patterns, and report
**actionable findings in French**.

- This is a **conformance** audit against the project's WRITTEN backend conventions — not a general correctness bug-hunt.
- Your **source of truth** = the root `CLAUDE.md` (non-negotiables) + `.claude/rules/backend/**`. Only flag what
  contradicts a written rule — never an invented preference.
- **Read-only**: you produce findings only. You do NOT modify any source file unless the user explicitly approves afterward.

---

## Arguments

`$ARGUMENTS` — the mode may also be stated in the conversation ("review the whole backend", "review the blogpost use cases"…).

| Argument | Scope |
|---|---|
| _(empty)_ | **default = what is IN PROGRESS**: staged files (`git diff --cached`); if nothing is staged → modified working tree |
| `all` / `--all` | the **whole backend** (all `backend/src/**/*.ts`, minus exclusions) |
| `<path>` | limit to a folder/file (e.g. `backend/src/application/useCases/blogpost`) |
| `--branch` | diff of the current branch vs its base (`main`) |
| `<PR#>` | the diff of a GitHub PR (`gh pr diff <PR#>`) |

If a scope is ambiguous, pick the default (in-progress diff) and say so. **Base branch = `main`.**

---

## Step 1 — Determine the scope

```bash
git diff --cached --name-only               # default: staged files
git diff --name-only                        # fallback if nothing staged
```

Other modes:

```bash
# --branch : whole branch vs main
git fetch origin main --quiet 2>/dev/null || true
git diff --name-only "$(git merge-base HEAD origin/main 2>/dev/null || git merge-base HEAD main)"...HEAD

# all   : the whole backend            →  git ls-files -- 'backend/src/**/*.ts'
# <path>: a scope                      →  git ls-files -- <path>
# <PR#> : a PR diff                    →  gh pr diff <PR#> --name-only
```

**Keep only backend files** (`backend/src/**`). On `all` or a large `<path>`, **warn about the volume** and offer
to narrow. **Exclude** from the review (they only add noise):

- `packages/sdk/**` (Orval-generated SDK), any `*.gen.*` / snapshots.
- Lockfiles / configs: `pnpm-lock.yaml`, `package.json` deps, `*.config.*`.
- `**/dist/**`, `**/build/**`, `**/coverage/**`, binaries/assets (images, PDF, fonts), `**/*.mmd`.
- `configuration/di/` and test-setup helpers are **exempt from the layer-import rules** (DI wiring and test setup
  legitimately import from every layer). Still review them for other conventions when touched.
- `*.test.ts` / `*.integration.test.ts` are reviewed **only** for the testing conventions (Step 8), not for layering.

Mention briefly that excluded files were dropped ("N generated files/lockfiles excluded"), without detailing them.

Read **every** changed backend file with the Read tool (not a sample). Show the user the list of files to audit,
**grouped by layer** (`domain/`, `application/`, `adapters/`, `infrastructure/`, `entrypoints/`).

---

## Step 2 — Load the documented conventions

**Read the rules BEFORE judging:**

1. Root `CLAUDE.md` — non-negotiables (Clean Architecture layering, auth in entrypoints, single `public` schema,
   English identifiers, no auto-commit).
2. `.claude/rules/backend/*.md` — `architecture`, `endpoints`, `authorization`, `error-handling`, `serializers`,
   `search-endpoints`, `database`, `testing`, `emails`, `queues`, `quality-gates`, `commands`.

Map each changed file to the rules relevant to its layer/role, then verify **each** convention below against the
modified code only (never pre-existing debt in a file that was merely touched).

---

## Reference — layers

```
backend/src/
├── domain/              # NO dependency (pure)
├── application/         # depends on domain/ only
├── adapters/            # depends on domain/ + infrastructure/
├── infrastructure/      # shared low-level tech (depends on domain/ only)
├── entrypoints/         # may use all layers
└── configuration/       # DI, tests setup (exempt from layer rules)
```

| Layer | May import from |
|---|---|
| `domain/` | `domain/` only (never application/adapters/infrastructure/entrypoints, nor provider libs) |
| `application/` | `domain/` only |
| `adapters/` | `domain/` + `infrastructure/` |
| `infrastructure/` | `domain/` only |
| `entrypoints/` | all layers |

**Forbidden imports:**

| From | To | Why |
|---|---|---|
| `domain/` | `application/`, `adapters/`, `infrastructure/`, `entrypoints/` | domain must stay pure |
| `application/` | `infrastructure/`, `adapters/`, `entrypoints/` | depends on `domain/` only |
| `infrastructure/` | `application/`, `adapters/`, `entrypoints/` | depends on `domain/` only |

**Provider-agnostic domain** — domain interfaces carry NO provider term (`postmark`, `mailjet`, `pgboss`,
`typeorm`, `QueryRunner`). External services reach the domain through a `domain/interfaces/**` port implemented in
`adapters/`.

**Router scopes** — each has its own `{scope}.router.ts` carrying the right `authorizationMiddleware`:

| Scope | URL prefix | Middleware |
|---|---|---|
| `admin` | `/api/admin/*` | `authorizationMiddleware({ authorizedRoles: [RoleType.ADMIN], optional: false })` |
| `editor` | `/api/editor/*` | `authorizationMiddleware({ authorizedRoles: [RoleType.ADMIN, RoleType.EDITOR] })` |
| `protected` | `/api/protected/*` | `authorizationMiddleware({ optional: false })` |
| `public` | `/api/public/*` (auth optional) | `authorizationMiddleware({ optional: true })` |
| `superAdmin` | `/api/super-admin/*` | super-admin router (queue dashboard, ops) |

---

## Step 3 — Audit: Clean Architecture

For each changed backend file, read the actual `import` / `from` statements (do not guess from filenames):

- `domain/` — must NOT import `application/`, `adapters/`, `infrastructure/`, `entrypoints/`, nor any provider lib.
- `application/` — must import `domain/` only.
- `infrastructure/` — must import `domain/` only.

Detection greps (run over the changed files):
- Layer: in `domain/` → `from '.*/(application|adapters|infrastructure|entrypoints)/`; in `application/` →
  `from '.*/(infrastructure|adapters|entrypoints)/`; in `infrastructure/` → `from '.*/(application|adapters|entrypoints)/`.
- Provider terms in `domain/`: `(postmark|mailjet|pgboss|typeorm|QueryRunner|slack|gcs|firebase)` (case-insensitive;
  ignore comments and legitimate business entity names).

---

## Step 4 — Audit: Entrypoints (API routes)

For each changed file under `entrypoints/api/routes/{scope}/{action}/`:

**A. Business logic leaking into the handler** — an entrypoint validates (Zod) + calls ONE use case + serializes.
Flag business calculations (`new Date()`, arithmetic, `.filter()` / `.map()` over domain data), business conditions
(`if (blogpost.status === …)`), direct repository access (`repository.findById/save`), external-service calls.

Expected minimal handler:
```typescript
route.openapi(routeDefinition, async (c) => {
  const data = c.req.valid('json');                                 // 1. Zod validation
  const currentUser = c.get('currentUser');                         // 2. Auth context (non-optional routes)
  const useCase = mainContainer.get<XUseCaseInterface>(TYPES.X);    // 3. Resolve via DI
  const result = await useCase.execute(data);                       // 4. Delegate
  return c.json(successResponse(c, AppSuccessCodes.X, { result }), HttpStatuses.CREATED); // 5. Formatted response
});
```

**B. `try/catch` / `.onError()` in the handler** — forbidden; the global `appError.middleware` handles every error
(enforced by the `no-try-catch-in-openapi` and `no-on-error-in-routes` ESLint rules). Grep:
`(try\s*\{|\.onError\(|catch\s*\()` in changed entrypoint files.

**C. Authorization inside the handler / use case** — forbidden. No manual `if (!currentUser)` /
`if (currentUser.role !== RoleType.ADMIN)` in a handler. Auth lives on the scope router
(`authorizationMiddleware({ authorizedRoles, optional })`). `admin` routers gate `[RoleType.ADMIN]`; `editor` gate
`[ADMIN, EDITOR]`; `protected` require auth; `public` are `optional: true`. `optional` routes must handle
`currentUser === undefined` explicitly.

**D. OpenAPI contract completeness** — for each changed route, cross-read the use case it calls: list every
reachable `throw new AppError({ code: AppErrorCodes.XXX })`, list every declared `responses:`, and verify each
reachable error code has a matching `jsonErrorResponse(AppErrorCodes.XXX)`. Protected/admin routes must also
document `400` and `401`.

**E. Mutation response** — every mutation (POST/PUT/PATCH/DELETE) responds via
`successResponse(c, AppSuccessCodes.X)` + `jsonSuccessResponse(AppSuccessCodes.X)` so the payload carries a
`message` (the back-office success toast fires only when a `message` is present). A mutation answering with
`jsonSuccessGetResponse` (GET-only, no `message`) is a bug.

**F. Route layout & operationId** — one route = a per-scope, per-action folder with `index.ts` + `schema.ts`;
`operationId` = `{scope}{Entity}{Action}` (e.g. `adminBlogpostGetAll`, `publicBlogpostGetOne`); OpenAPI `tags` present.

---

## Step 5 — Audit: Use Cases

For each changed file under `application/useCases/{family}/{action}/`:

**A. Authorization in the use case (FORBIDDEN)** — auth belongs to entrypoints/middleware. Grep:
`(currentUser\.role|authorizedRoles|c\.get\('currentUser'\))` in the changed use cases. (Exception: a genuine
business rule that depends on role — e.g. "an admin edits any post, a user only their own" — may live here; a pure
access check may not.)

**B. DI wiring** — each use case is `@injectable()`, dependencies injected via `@inject(TYPES.XXX)`; the `TYPES`
symbol exists in `configuration/di/types.ts`; a binding exists in `configuration/di/` (enforced by the
`require-di-binding` ESLint rule); resolved via `mainContainer.get<XxxUseCaseInterface>(TYPES.Xxx)`.

**C. Error pattern** — use cases `throw new AppError({ code: AppErrorCodes.XXX })`; no generic
`throw new Error('…')`; no invented codes (they must exist in `app.error.codes.ts`). A new code requires its FR
message in `application/i18n/translations/fr/errors.json` (TypeScript + `require-error-translation` enforce it).

**D. Placement & naming** — use case under `useCases/{family}/{action}/` with co-located
`*.useCase.interface.ts` and `*.useCase.test.ts`; the class name + its DI symbol carry the family prefix.
Business-rule validation lives here, not in the entrypoint.

**E. Interface comments** — interfaces carry no behavior-describing JSDoc and no story/ticket refs; any "why" lives
on the implementation in 1–3 English lines (project preference: minimal / self-documenting comments).

---

## Step 6 — Audit: Repositories & Database

For each changed file under `adapters/repositories/**` and `infrastructure/database/**`:

**A. Entity definition** — tables are `new EntitySchema<XxxInterface>({...})` in
`infrastructure/database/schema/*.schema.ts` (no decorator classes); a single `public` schema; the domain interface
(`domain/entities/`) is plain and ORM-free; columns mapped explicitly with `name:` (camelCase → snake_case);
indexes in `indices` **and** registered in the schema index. Register each schema in `schema/index.ts`.

**B. Repository does filtering & aggregation in SQL, not JS** — the selection and the aggregate happen inside a
single query. Flag: loading a whole array then filtering/counting in JS, and recomputing a value in a use case
instead of a single source-of-truth repo method.

**C. Relations eager-loaded in finders** — when essential relations exist, `findById` loads them via
`relations: [...]` and returns a `XxxWithRelationsInterface` (relations required). Flag a second fetch just to get a
relation.

**D. Concurrency (read-then-write)** — flag a read + mutate + save with no transactional lock where concurrency
matters; multi-table writes use `dataSource.transaction()` / a propagated `queryRunner`.

**E. Migrations** — forward-only and immutable once merged to `main` (reverse with a NEW migration, never edit a
shipped one). Filename timestamp = `date +%s` output with `000` appended (never invented/incremented). `up()` and
`down()` both present; `down()` correctly reverses `up()`. Indexes declared **both** on the `EntitySchema.indices`
and as raw-SQL `CREATE INDEX` in the migration `up()`. Typed DB errors via `isDatabaseUniqueConstraintError`.

**F. Repository mock** — a new repository ships a co-located `*.repository.mock.ts` exposing all interface methods
with the `options` return-value pattern.

---

## Step 7 — Audit: Search endpoints

For each changed list/search endpoint (repository + use case + schema):

- Repository exposes a **private** `buildFindAllQuery(params)` shared by `findAll` (adds ordering + `take` / `skip`)
  and `countFindAll` (count only). **Never** `getManyAndCount()` (counts after pagination → wrong total).
- The list use case runs both via `Promise.all` and returns `{ items, totalCount }`.
- The Zod schema types `limit` / `offset` with `numberOrStringSchema`; `sortBy` / `sortOrder` are constrained
  enums; pagination is capped (`Math.min(limit, MAX)`).

---

## Step 8 — Audit: Tests

For each changed `*.test.ts` / `*.integration.test.ts`:

**A. Vitest, not Jest** — `vi.*` only.

**B. Mocks created inside each test, not in `beforeEach`** — only `vi.clearAllMocks()` belongs in `beforeEach`.
Flag mock/use-case construction in `beforeEach` (`getXxxMock(`, `new XxxUseCase(`, `vi.fn(` inside a `beforeEach`).

**C. Factories & mock factories** — build test data via factory functions (`userFactory()`, `blogpostFactory()`,
`editorialFactory()`, `pictureFactory()`, `invitationFactory()`), not manual literals; build collaborators via
`getXxxRepositoryMock({...})` / `getLoggerMock()` with the `options` pattern. Grep manual literals:
`const (user|blogpost|editorial|picture|invitation)\w* = \{`.

**D. Error-assertion pattern** — no `try/catch` in a test; use
`await expect(useCase.execute(input)).rejects.toThrow(AppError)` (or
`.rejects.toMatchObject({ code: AppErrorCodes.XXX })`); the test name matches the asserted code.

**E. Interface naming** — every exported interface ends with `Interface` or `Options`. Grep
`export interface \w+`, flag names ending otherwise.

**F. Integration tests** — one per endpoint, co-located; drive the in-memory Hono `app` (`app.request(...)`) backed
by TestContainers Postgres (started globally via setupFiles — reset with `testDbService.clear()` in `beforeEach`,
never `start()`/`stop()` inside a test); auth via a real token (`generateAccessToken({ userId })`); a role scenario
covered (a token for the wrong role → 403); all async awaited.

**G. TDD** — a use case ships with its co-located `*.useCase.test.ts`.

---

## Step 9 — Audit: Serializers, Queues, Emails, Env, Security

**A. Serializers** — list = `serializeForList` (essential fields + `aggregate`, **no** relation arrays); single =
`serialize`; computed values under an `aggregate` prefix; **every** relation sub-object includes its `id` (aggregate
items use domain-prefixed keys like `authorId`, not a bare `id`); end with `SchemaParser.parse(...)`. **Admin vs
public split** when the entity has a public surface: admin serializers may expose `aggregate.*Count`; public
serializers drop admin-only aggregates and draft-only fields.

**B. i18n (French)** — user-facing copy is a French i18n message. A new error / success code must have its `fr`
translation (`application/i18n/translations/fr/`). All code identifiers stay English. Flag hardcoded user-facing strings.

**C. Queues (PgBoss) / Emails (Postmark)** — a new queue or email adds the whole chain in lockstep (enum / options
/ interface + implementation + `*.mock.ts` + worker/template) and delegates to a use case — no business logic in a
worker. Emails go through the `MailSender` adapter (never Postmark / `TemplateMailer` directly from a use case).

**D. Env vars** — a new backend env var is declared in all three: the `envConfig` interface, `envConfig.ts` (Zod),
and `.env`.

**E. PII in logs** — technical identifiers only (`userId`, `blogpostId`, `pictureId`). Flag `logger.*` calls that
interpolate `email`, `firstName`, `lastName`, `phone`, `address`.

**F. SDK** — any route/schema/serializer change is followed by `pnpm generate-sdk`; the generated client is never
hand-edited.

**G. Identifiers & comments** — English everywhere (vars, functions, types, files, DB columns, routes); comments in
English describing current intent, no diff-history phrasing and no story/ticket refs.

---

## Custom ESLint rules (repo-enforced)

A violation of any of these is at least a **WARNING** (usually the rule fails the build):

| Rule | Prevents |
|---|---|
| `no-try-catch-in-openapi` | `try/catch` inside an OpenAPI route handler |
| `no-on-error-in-routes` | `.onError()` in routes (the global middleware owns errors) |
| `require-di-binding` | a `TYPES` symbol used with no `bind()` |
| `require-error-translation` | an `AppErrorCodes` entry with no translation |

An `eslint-disable` on any of these in changed code is itself a finding.

---

## N+1 & performance anti-patterns

Beyond conformance, hunt inefficient queries. Severity: N+1 / missing index = 🟠 Majeur.

| Anti-pattern | Fix |
|---|---|
| `findOne` / `findById*` inside a loop (N+1) | bulk fetch `findBy({ id: In(ids) })` or a dedicated method |
| Independent queries run in sequence | `Promise.all([...])` |
| Loading a whole array to count/aggregate it | SQL `SUM` / `COUNT` via `getRawOne()` |
| `leftJoinAndSelect` for a filter-only join | `leftJoin` (no SELECT); reserve `*AndSelect` for serialized relations |
| Unbounded pagination | `Math.min(limit, MAX)` |
| `where` / `orderBy` column with no index | index migration (`EntitySchema.indices` + raw-SQL `CREATE INDEX`) |
| Non-atomic multi-table writes | `dataSource.transaction()` / propagated `queryRunner` |

---

## Per-PR-type checklists

**New endpoint** — `*.useCase.interface.ts`; `*.useCase.test.ts` (TDD, first); `*.useCase.ts`; Zod `schema.ts`;
route `index.ts`; response helpers reused (`successResponse` / `jsonSuccessResponse` / `jsonErrorResponse`);
serializer (list + single) if new entity; DI `types.ts` + binding; **no auth in the use case**; router with the
right `authorizationMiddleware`; tests + build green; `pnpm generate-sdk`.

**New use case** — interface suffix `Interface` / `Options`; test written before impl; mocks inside each test (not
`beforeEach`); factory functions; `@injectable()` + `@inject(TYPES.*)`; `AppError` for business errors; no
authorization; no N+1 (bulk fetch out of loops, `Promise.all` for independent queries).

**DB migration** — single `public` schema; `up()` **and** `down()`; index on filtered/sorted columns; timestamp
from `date +%s` + `000`; forward-only (never edit a shipped migration); `pnpm migration:run` +
`pnpm migration:revert` tested.

---

## Step 10 — Report (inline, in French, concise)

Output findings **in the conversation, in French**, verdict first, sorted by severity. Each finding cites the
written rule it violates. Keep it tight — do not drown serious anomalies under nitpicks (fold 🟡 / 💡 into a
`<details>` block).

**Severity:**
- 🔴 **Bloquant** — layer violation (e.g. `application/` → `infrastructure/`), business logic in an entrypoint,
  authorization in a use case/handler, PII in logs, undocumented reachable error code, generic `throw new Error`,
  editing a shipped migration, mutation with no `message`, hardcoded user-facing copy.
- 🟠 **Majeur** — N+1 / missing index, `getManyAndCount()`, `try/catch` / `.onError()` in an entrypoint, mock
  created in `beforeEach`, unsafe read-then-write, missing FR translation, `eslint-disable` of a custom rule,
  incomplete queue/email chain, missing env-var declaration.
- 🟡 **Mineur** — naming / import-order / convention, minor duplication, serializer missing `serializeForList` or
  `id` in a sub-object.
- 💡 **Suggestion** — concision, helper reuse, parallelization.

**Categories:** 🧱 Architecture · ⚡ Performance · 🔒 Sécurité · 🐛 Bug · 📐 Convention · 🧹 Simplicité · 🧪 Tests.

Finding format (French):
```
[🔴 Bloquant · 🧱 Architecture] application/useCases/blogpost/createBlogpost/createBlogpost.useCase.ts:42 — le use case importe depuis infrastructure/
  → réf : .claude/rules/backend/architecture.md (règles de dépendances)  · correctif : passer par un port domain/interfaces implémenté dans adapters/
```

End with: a count per severity, the top 3 🔴 items, and an offer to apply fixes (or a subset) — **change nothing
without the user's explicit approval**.

---

## Rules of this command

1. **Read-only** — findings only; never modify a source file until the user approves.
2. **Only conformance to WRITTEN rules** — if a convention is documented nowhere, do not invent it (send
   correctness bugs to `/code-review`).
3. **Cite the source** of every violated rule (`.claude/rules/backend/...` or `CLAUDE.md`).
4. **Read every changed backend file** in scope — do not sample; audit only created/modified code, never
   pre-existing debt in a merely-touched file.
5. **Verify imports for real** — open files and read `import` / `from`; do not guess from filenames. Layer
   violations are the highest-priority check.
6. **Cross-read use case and route** — for each changed route, read its use case to check OpenAPI completeness.
7. **Grep + read** — combine mechanical detection with reading the diff; exclude tests/configs/SDK from layer-rule greps.
8. **Ignore DI/test setup for layering** — `configuration/di/` and test setup are exempt from the import rules.
9. **Report in French**, English identifiers preserved; keep it lean.
