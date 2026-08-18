# E2E Integration Tests

Scenario tests that exercise a **complete, chained flow** across every layer (HTTP → use case → DB),
where each step builds on the previous one (the login token authenticates later calls, an id returned by
a create feeds the read/delete, …).

Same machinery as the co-located integration tests — TestContainers (real Postgres) and the Hono `app`
mounted in memory — grouped here because they tell one end-to-end story instead of covering one endpoint.

## Run

```bash
pnpm test:be:integration                    # all integration + e2e tests
pnpm test:be:integration adminBlogpostFlow  # one scenario (Vitest pattern filter)
```

## Scenarios

| File | Description |
|------|-------------|
| `adminBlogpostFlow` | Admin logs in → creates a blogpost with the issued token → reads it back → deletes it → confirms it's gone (+ unauthenticated / wrong-password rejections) |

## Convention

- File: `{scenario}.integration.test.ts` (picked up by the `**/*.integration.test.ts` glob).
- One file = one complete business scenario; steps chain via captured values (tokens, ids).
- `app.request()` for HTTP calls — **no SDK**.
- `userFactory` / `blogpostFactory` + `testDbService.persist*` to seed; `testDbService` to verify in DB.
- Use the token returned by `POST /api/public/auth/login` to authenticate the chain (or
  `generateAccessToken({ userId })` when you only need a token, not the login step itself).
- `testDbService.clear()` runs before each test, so seed what a test needs inside it.
