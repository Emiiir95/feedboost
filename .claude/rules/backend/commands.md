---
paths: ["backend/**"]
---

# Backend Commands

All commands run from the **repo ROOT** (the monorepo workspace directory), never from `backend/`.

Workspace aliases exist for filtered runs: `pnpm be <script>` (backend), `pnpm bo <script>` (back-office),
`pnpm wa <script>` (webapp), `pnpm ea <script>` (expo-app), `pnpm sdk <script>` (SDK).

---

## Development

```bash
pnpm dev:be                  # Start backend dev server (port 8080)
pnpm start:database          # PostgreSQL + Adminer (start this first)
pnpm dev:be-queue-consumer   # Queue consumer (pg-boss workers)
pnpm start:be-cron           # Cron scheduler
```

---

## Testing

```bash
pnpm test:be                 # All backend tests
pnpm test:be:unit            # Unit only (fast, mocked deps)
pnpm test:be:integration     # Integration (full stack, TestContainers)

# Filter by pattern (Vitest syntax - pattern passed directly, no flags)
pnpm test:be:unit createBlogpost.useCase.test    # a specific unit file
pnpm test:be:integration blogpostGetAll          # integration by pattern
pnpm test:be createBlogpost                       # any test matching pattern
```

Test env auto-loads `.env.test` (`test:be` runs through `be-test`).

---

## Database

```bash
pnpm start:database          # PostgreSQL + Adminer (Docker)
pnpm stop                    # Stop the DB containers
pnpm migration:run           # Run pending migrations
pnpm migration:create src/infrastructure/database/migrations/AddThing   # Empty migration (hand-written SQL)
pnpm migration:generate src/infrastructure/database/migrations/AddThing # Generate from entity changes
pnpm migration:revert        # Revert last migration
pnpm drop:database           # DANGER - drops then re-runs migrations
pnpm fixtures:load           # Load dev fixtures
```

Adminer UI: http://localhost:8089. Migrations live in `backend/src/infrastructure/database/migrations/`. Single
Postgres schema `public` — see `database.md`.

---

## Build & Validation

```bash
pnpm build:be                # Build backend
pnpm typecheck:be            # Type-check only
pnpm lint && pnpm test:be && pnpm build:be   # backend validation gate (run after ANY backend change)
```

---

## SDK Generation

```bash
pnpm generate-sdk            # OpenAPI spec + Orval TypeScript client

# Runs, in order:
# 1. generate-openapi-doc  → backend emits openapi.json
# 2. generate-orval-sdk    → Orval writes the client into packages/sdk/
```

Regenerate after any route/schema change so frontends stay in sync.

---

## Linting

```bash
pnpm lint          # lint all workspaces (parallel)
pnpm lint:fix      # auto-fix
pnpm be lint       # backend only
```

---

## Common Workflows

### New Use Case (TDD)

```bash
mkdir -p backend/src/application/useCases/blogpost/createBlogpost
touch backend/src/application/useCases/blogpost/createBlogpost/createBlogpost.useCase.ts
touch backend/src/application/useCases/blogpost/createBlogpost/createBlogpost.useCase.test.ts

pnpm test:be createBlogpost        # RED
# implement use case
pnpm test:be createBlogpost        # GREEN
pnpm lint && pnpm test:be && pnpm build:be
```

### New Migration

```bash
# 1. Edit/add the EntitySchema in infrastructure/database/schema/
# 2. Generate
pnpm migration:generate src/infrastructure/database/migrations/AddBlogpostTable
# 3. Review the SQL
# 4. Apply, verify in Adminer, test rollback
pnpm migration:run
pnpm migration:revert
pnpm migration:run
```

### New API Route

```bash
mkdir -p backend/src/entrypoints/api/routes/admin/blogpostCreate
touch backend/src/entrypoints/api/routes/admin/blogpostCreate/index.ts
touch backend/src/entrypoints/api/routes/admin/blogpostCreate/schema.ts
# Zod schema + handler (auth in the scope router, not the handler)
# Register in the scope router → integration test → regenerate SDK
pnpm test:be:integration blogpostCreate
pnpm generate-sdk
```

---

## Troubleshooting

### Port in use

```bash
lsof -i :8080
kill -9 <PID>
PORT=8081 pnpm dev:be
```

### DB connection

```bash
docker ps | grep postgres
pnpm start:database
```

Connection settings are discrete env vars in `.env`, assembled in `adapters/envConfig/envConfig.ts`.

### Tests

```bash
pnpm test:be createBlogpost.useCase.test   # single file
pnpm test:be --reporter=verbose            # verbose
# missing mocks?  → vi.clearAllMocks() in beforeEach
# hanging async?  → await every async op
```
