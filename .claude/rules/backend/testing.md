---
paths: ["backend/**"]
---

# Testing Guide - Backend

**Philosophy**: TDD (Test-Driven Development) + complete coverage. Every `*.useCase.ts` has a matching
`*.useCase.test.ts`.

---

## Standards

### 1. Interface Naming Convention

**MANDATORY**: every interface has an `Interface` or `Options` suffix (enforced by lint).

```typescript
// WRONG
export interface CreateBlogpostInput { ... }

// CORRECT
export interface CreateBlogpostInputInterface { ... }
```

### 2. Factory Functions for Test Data

**MANDATORY**: build test data with factories, never hand-rolled objects.

```typescript
// WRONG
const blogpost = { id: 'id', title: 'Test', slug: 'test' };

// CORRECT
const blogpost = blogpostFactory({ title: 'Test' });
```

**Available**: `userFactory()`, `blogpostFactory()`, `editorialFactory()`, `pictureFactory()`,
`invitationFactory()`. Path: `domain/entities/<name>/<name>.factory.ts`.

### 3. Repository Mocks

**MANDATORY**: use the provided mock factory, never a hand-built `{ findById: vi.fn() }`.

```typescript
// WRONG
const mockRepo = { findById: vi.fn(), save: vi.fn() };

// CORRECT
const mockRepo = getBlogpostRepositoryMock({
  findById: blogpost,  // pre-configured return value
});
```

**Available**: `getBlogpostRepositoryMock()`, `getUserRepositoryMock()`, `getLoggerMock()`, etc.
Path: `adapters/repositories/<name>Repository/<name>.repository.mock.ts`.

### 4. Mock Factory Options Pattern

Pass return values through the `options` argument; don't chain `.mockResolvedValue()` afterwards.

```typescript
// CORRECT
const mockRepo = getUserRepositoryMock({ findByEmail: existingUser });

// WRONG - manual override
const mockRepo = getUserRepositoryMock();
mockRepo.findByEmail.mockResolvedValue(existingUser);
```

Override manually only for dynamic per-call values.

---

## Test Strategy

| Type | Purpose | Pattern | Speed |
|------|---------|---------|-------|
| **Unit** | Business logic | `.useCase.ts` → `.useCase.test.ts` | <100ms |
| **Integration** | Full stack (HTTP → DB) | One per endpoint, TestContainers | 30-90s |

---

## Mock Creation Pattern

**NEVER create mocks in `beforeEach` - ALWAYS create mocks inside each test.** Only `vi.clearAllMocks()` belongs
in `beforeEach`.

### CORRECT

```typescript
describe('CreateBlogpostUseCase', () => {
  beforeEach(() => {
    vi.clearAllMocks();  // ONLY this in beforeEach
  });

  it('should create blogpost', async () => {
    // Arrange - ALL setup inside the test
    const blogpost = blogpostFactory({ title: 'Test' });
    const mockRepo = getBlogpostRepositoryMock({ save: blogpost });
    const useCase = new CreateBlogpostUseCase(mockRepo);

    // Act
    const result = await useCase.execute({ title: 'Test', content: '...' });

    // Assert
    expect(result.title).toBe('Test');
    expect(mockRepo.save).toHaveBeenCalled();
  });

  it('should throw when title empty', async () => {
    const mockRepo = getBlogpostRepositoryMock();
    const useCase = new CreateBlogpostUseCase(mockRepo);

    await expect(useCase.execute({ title: '', content: '' })).rejects.toThrow(AppError);
  });
});
```

**Why**: all setup visible in one place; self-contained, independent tests; no re-mocking; copy/paste friendly.

---

## Integration Test Pattern

Integration tests hit the **in-memory Hono `app`** (`app.request(url, init)`), backed by a real TestContainers
PostgreSQL. Both are started **globally** via setupFiles — do NOT `start()`/`stop()` the DB inside a test; reset
it with `testDbService.clear()` in `beforeEach`.

- `app` + `testDbService` from `@/configuration/tests/vitest.containers.setup`.
- `generateAccessToken({ userId })` from `@/configuration/tests/helpers/auth/auth.helper`.
- `testDbService` exposes seed/verify helpers: `clear()`, `persistUser()`, … (use what it actually exposes).

```typescript
import { app, testDbService } from '@/configuration/tests/vitest.containers.setup';
import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { userFactory } from '@/domain/entities/user/user.factory';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

describe('POST /api/admin/blogpost', () => {
  beforeEach(async () => {
    await testDbService.clear();
    vi.clearAllMocks();
  });

  it('should create a blogpost', async () => {
    // Arrange - seed an admin, mint a token
    const admin = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(admin);
    const token = await generateAccessToken({ userId: admin.id });

    // Act
    const response = await app.request('/api/admin/blogpost', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', content: 'Content', slug: 'test' }),
    });

    // Assert - HTTP + DB
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.id).toBeDefined();
  });

  it('should fail without auth', async () => {
    const response = await app.request('/api/admin/blogpost', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test' }),
    });
    expect(response.status).toBe(401);
  });
});
```

> `testDbService` / `userFactory` field and method names above are illustrative — use what the service and
> factory actually expose.

---

## Common Errors & Fixes

| Error | Fix |
|-------|-----|
| Manual object creation | Use factory functions |
| Manual mock creation | Use `getXRepositoryMock()` |
| Interface without suffix | Add `Interface` or `Options` |
| Missing `vi.clearAllMocks()` | Add in `beforeEach` |
| Missing `await` | Add `async/await` to the test |
| Real dependency in a unit test | Use mocks |
| Mocks in `beforeEach` | Create inside each test |

---

## Running Tests

```bash
pnpm test:be                    # all backend tests
pnpm test:be:unit               # unit only (fast)
pnpm test:be:integration        # integration only (TestContainers)
pnpm test:be createBlogpost     # filter by pattern (forwarded to Vitest)
```

Test env auto-loads `.env.test`.

---

## TDD Workflow

1. **Red**: write the failing test
2. **Green**: implement the minimum to pass
3. **Refactor**: improve the code
4. **Verify**: `pnpm lint && pnpm test:be && pnpm build:be`
