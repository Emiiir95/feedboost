---
paths: ["backend/**"]
---

# Quality Gates - Backend

## MANDATORY Workflow

After ANY backend modification → execute in strict order:

```bash
1. pnpm lint          # Lint passes (all workspaces, parallel)
2. pnpm test:be       # All backend tests pass
3. pnpm build:be      # Compilation success
```

**NO EXCEPTIONS** — even for "small changes".

**One-liner**:
```bash
pnpm lint && pnpm test:be && pnpm build:be
```

If the change touches a route/schema/serializer, also regenerate the SDK:
```bash
pnpm generate-sdk
```

---

## Gate Details

### 1. Lint

**Command**: `pnpm lint` (backend only: `pnpm be lint`). Auto-fix with `pnpm lint:fix`. Failure → STOP, fix.

Local ESLint rules enforce several conventions — a violation (or an `eslint-disable` of one) is a finding:

| Rule | Prevents |
|------|----------|
| `no-try-catch-in-openapi` | `try/catch` inside an OpenAPI route handler |
| `no-on-error-in-routes` | `.onError()` in routes (the global middleware owns errors) |
| `require-di-binding` | a `TYPES` symbol used with no `bind()` |
| `require-error-translation` | an `AppErrorCodes` entry with no translation |
| `no-direct-stripe-import` | importing `stripe` outside `infrastructure/stripe/` |

### 2. Tests

**Command**: `pnpm test:be` — all tests pass, none skipped. Every `*.useCase.ts` has a matching
`*.useCase.test.ts`.

```bash
pnpm test:be:unit                  # Unit only (fast)
pnpm test:be:integration           # Integration (TestContainers Postgres)
pnpm test:be createBlogpost        # Filter by pattern
```

### 3. Build Validation

**Command**: `pnpm build:be` (type-only check: `pnpm typecheck:be`). TypeScript compilation, no type errors, no
circular imports. Failure → STOP, fix.

---

## Error Patterns & Fixes

### Test Failures

```typescript
// Mock not cleared between tests
beforeEach(() => {
  vi.clearAllMocks();  // MANDATORY
});

// Real dependency in unit test
const repo = new BlogpostRepository();     // WRONG
const repo = getBlogpostRepositoryMock();  // CORRECT (use provided mock/factory)

// Async test without await
it('should create', async () => {
  await useCase.execute(data);  // CORRECT
});
```

### Build Failures

- Type error → fix the type definition or the call site.
- `Circular dependency detected` → extract an interface, wire via DI.

---

## Migration Validation

```bash
pnpm migration:generate src/infrastructure/database/migrations/AddBlogpostTable
# Review SQL
pnpm migration:run
pnpm migration:revert       # test rollback
pnpm migration:run
```

Filename uses the current Unix timestamp in ms (`date +%s` then append `000`). Never invent or increment a
timestamp. Migrations are forward-only once merged — reverse a shipped one with a NEW migration.

---

## Related Gates

- **i18n**: after adding an error/success code, fill its message in `application/i18n/translations/fr/`
  (TypeScript + `require-error-translation` enforce it). Code identifiers stay English.
- **Env vars**: a new backend env var is declared in all three: the `envConfig` interface, `envConfig.ts` (Zod),
  and `.env`.

---

## Task Completion Checklist

**NEVER mark a backend task complete without**:

- [ ] `pnpm lint` pass
- [ ] `pnpm test:be` pass
- [ ] `pnpm build:be` pass
- [ ] SDK regenerated if the API surface changed (`pnpm generate-sdk`)

**No "fix later", no "just a warning".**

---

## Back-Office Counterpart

When the same change also touches `back-office/`:

```bash
pnpm test:bo && pnpm typecheck:bo && pnpm build:bo
```
