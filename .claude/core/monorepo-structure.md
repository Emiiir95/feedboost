# Monorepo Structure - Minimal Template

## CRITICAL: Execute from Root

**Path**: Project root directory

- NEVER: `cd backend/ && pnpm test`
- ALWAYS: `pnpm test:be` (from root)

---

## Architecture

```
project/                      # ROOT - execute here
├── backend/                  # Node.js API (Hono, Clean Architecture, TypeORM)
│   └── src/
│       ├── domain/           # Entities, interfaces
│       ├── application/      # Use cases, services
│       ├── adapters/         # Repository implementations
│       ├── infrastructure/   # External services, DB
│       ├── entrypoints/      # API routes, jobs
│       └── configuration/    # DI, tests setup
├── back-office/              # React 19 + Vite (admin panel)
├── expo-app/                 # Expo 55 + React Native 0.83 (mobile app)
│   └── src/
│       ├── screens/          # App screens
│       ├── components/       # UI components (atoms, molecules, nuclei)
│       ├── configs/          # API, axios, queryClient, i18n
│       ├── store/            # Zustand + MMKV
│       └── container/        # React Navigation
├── packages/sdk/             # Auto-generated TypeScript SDK (OpenAPI)
├── .claude/                  # Claude Code config
│   ├── core/                 # Universal rules
│   ├── backend/              # Backend context
│   ├── back-office/          # Back-office context
│   ├── expo/                 # Expo app context
│   └── commands/             # Slash commands
├── CLAUDE.md                 # Main orchestrator
└── pnpm-workspace.yaml       # Workspace definition
```

---

## Workspaces

| Package | Type | Commands |
|---------|------|----------|
| backend | Node.js API | `pnpm dev:be`, `pnpm test:be`, `pnpm build:be` |
| back-office | React 19 (admin) | `pnpm dev:bo`, `pnpm build:bo` |
| expo-app | Expo 55 (mobile) | `pnpm dev:ea`, `pnpm ea android`, `pnpm ea ios` |
| packages/sdk | TypeScript SDK | `pnpm generate-sdk` |

**Details** -> .claude/rules/backend/architecture.md

---

## Commands Pattern

**Workspace prefixes** (from root):

```bash
# Backend
pnpm dev:be              # Dev server (port 8080)
pnpm test:be             # All tests
pnpm test:be:unit        # Unit tests only
pnpm test:be:integration # Integration tests
pnpm build:be            # Build

# Database
pnpm start:database      # PostgreSQL + Adminer
pnpm migration:run       # Run migrations
pnpm migration:generate  # Generate migration
pnpm fixtures:load       # Load test data

# Back-office
pnpm dev:bo              # Back-office dev (port 3001)
pnpm build:bo            # Back-office build

# Expo App
pnpm dev:ea              # Expo dev server (expo start --clear)
pnpm ea android          # Build & run Android
pnpm ea ios              # Build & run iOS
pnpm prebuild:ea         # Regenerate native projects

# SDK
pnpm generate-sdk        # OpenAPI -> TypeScript SDK
```

**Full reference** -> .claude/rules/backend/commands.md

---

## Clean Architecture Layers

```
src/
├── domain/              # NO imports (pure)
├── application/         # domain/ ONLY
├── adapters/            # domain/ + infrastructure/
├── infrastructure/      # domain/ ONLY
└── entrypoints/         # all layers
```

**Each layer contains**:
- `domain/` - Entities, interfaces, factories
- `application/` - Use cases
- `adapters/` - Repository implementations
- `infrastructure/` - External services (email, storage, etc.)
- `entrypoints/` - API routes

**Reference** -> .claude/rules/backend/architecture.md

---

## Database

**Single Schema**: `public`

**Entities**:
- User, UserToken
- Blogpost, Editorial
- Picture
- WebsiteInformation

```bash
pnpm start:database      # PostgreSQL + Adminer (Docker)
pnpm migration:run       # Run migrations
pnpm fixtures:load       # Load dev data
```

---

## Dependencies

**Shared** (root package.json):
```json
{
  "pnpm": {
    "overrides": {
      "zod": "3.25.67"    # Single version across monorepo
    }
  }
}
```

**Rule**: Consistent versions via overrides

---

## Environment

**Files**:
- `.env` -> local development
- `.env.test` -> tests
- Production -> system variables

**Commands**:
```bash
pnpm dev:be           # Auto-loads .env
pnpm test:be          # Auto-loads .env.test
```

**Add variable in 3 places**:
1. `domain/interfaces/envConfig.interface.ts`
2. `adapters/envConfig/envConfig.ts` (+ Zod validation)
3. `.env` file

---

## SDK Generation

```bash
pnpm generate-sdk        # Backend OpenAPI -> TypeScript SDK
# -> packages/sdk/src/api/*.ts
```

Back-office imports SDK:
```typescript
import { AdminUserApi, PublicBlogpostApi } from '@packages/sdk/src';
```

---

## Isolation Rule

**NO cross-package imports**

Communication:
- Back-office <-> Backend: HTTP API (SDK)
- Backend internal: DI containers
- NEVER: `import { X } from '../../../backend/src/'`

---

## Common Errors

- `cd backend/ && pnpm test` -> `pnpm test:be` (from root)
- Wrong import paths -> Use SDK for frontend-backend communication

**Node requirement:** >= 20

## Auto-Activation

Wrong directory -> STOP with correction to root + proper command
