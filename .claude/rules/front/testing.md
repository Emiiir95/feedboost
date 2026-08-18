---
paths: ["back-office/**","webapp/**"]
---

# Testing - Front (Vitest + MSW)

Back-office testing with Vitest + MSW + React Testing Library.

## Stack

| Tool | Usage |
|------|-------|
| **Vitest** | Test framework |
| **React Testing Library** | React utilities |
| **MSW** | API call mocking |

---

## Structure

```
back-office/src/
├── test/
│   ├── vitest.setup.ts    # Global config (MSW lifecycle, jsdom mocks, react-i18next mock)
│   ├── test-utils.tsx     # Custom render with providers
│   └── msw-server.ts      # MSW server instance (setupServer(), no default handlers)
└── components/**/*.test.tsx
```

`vitest.setup.ts` mocks `react-i18next` so `t(key) => key` (no real translation loading — tests never depend on
copy), stubs jsdom gaps (`ResizeObserver`, `scrollIntoView`) used by Radix/SnowForm, and drives the MSW
lifecycle: `server.listen({ onUnhandledRequest: 'warn' })`, `resetHandlers()` after each test, `close()` at end.

---

## Utils — always tested (pure functions)

Every `back-office/src/utils/*.ts` (and `api/utils.ts`) has a **co-located `*.test.ts`** — plain Vitest, no MSW /
providers — covering the real branches and edge cases (empty / null / undefined input, formatting, the fallback
value).

**Beyond utils, test what matters — not everything.** A component or hook gets a test **when its logic is
non-trivial** (the complex forms and pages first); don't force one on a trivial presentational component. The one
context that always earns a thorough test is **`AuthContext`** — it gates every guard, menu and fetch: cover the
role derivation (`isAdmin` / `isEditor`) and the `clearUser()` cache-wipe on logout.

---

## Custom Render

Import `renderWithProviders` from `@/test/test-utils` (re-exports testing-library + `userEvent`). It wraps the
component in a fresh `QueryClient` (retry disabled) and the `ConfirmDialogProvider`, and runs
`setupSnowFormConfig()` so SnowForm fields render.

```typescript
import { renderWithProviders, screen, waitFor } from '@/test/test-utils';

it('should render component', async () => {
  renderWithProviders(<MyComponent />);
  expect(await screen.findByTestId('greeting')).toHaveTextContent('Hello');
});
```

---

## MSW Pattern

Each test mocks its own endpoints via `server.use()`. Use the real SDK route path for the scope under test
(`/api/{scope}/...`): `/api/admin/...`, `/api/public/...`.

```typescript
import { http, HttpResponse } from 'msw';
import { server } from '@/test/msw-server';

it('should render data from API', async () => {
  // Arrange - mock the endpoint
  server.use(
    http.get('/api/public/blogpost', () => {
      return HttpResponse.json({
        blogposts: [{ id: '1', title: 'Post 1' }],
      });
    }),
  );

  // Act
  renderWithProviders(<BlogpostTable />);

  // Assert — find by test-id, then check its content (never query the translated text)
  expect(await screen.findByTestId('datatable-row-0')).toHaveTextContent('Post 1');
});
```

---

## Factory Functions

Type mocks with the SDK response models so they stay in sync with the API contract.

```typescript
import { PublicBlogpostGetAll200BlogpostsItem } from '@packages/sdk/src';

const createBlogpostMock = (
  overrides: Partial<PublicBlogpostGetAll200BlogpostsItem> = {},
): PublicBlogpostGetAll200BlogpostsItem => ({
  id: '1',
  title: 'Test Blog Post',
  slug: 'test-post',
  // ... all fields
  ...overrides,
});

server.use(
  http.get('/api/public/blogpost', () =>
    HttpResponse.json({
      blogposts: [
        createBlogpostMock({ title: 'First Post' }),
        createBlogpostMock({ id: '2', title: 'Second Post' }),
      ],
    }),
  ),
);
```

---

## Query strategy — target `data-testid`, not text (PROJECT RULE)

The setup mocks `t(key) => key` — so translated text is not rendered in tests. **Queries MUST target
`data-testid`**: add one to the element under test and query it with `getByTestId` / `findByTestId`. **Never
query by translated text or accessible name.**

- ✅ `screen.getByTestId('blogpost-row-1')`, `await screen.findByTestId('blogpost-title')`
- ❌ `getByText('Enregistrer')`, `getByRole('button', { name: 'Supprimer' })` — breaks on any copy/i18n change.
- Only exception: asserting a **dynamic data value** returned by the API may use `findByText(value)`, preferably
  scoped inside a `data-testid` container (`within(getByTestId('row')).getByText(value)`).

**Test-ids available in SnowTable**: `datatable`, `datatable-loading`, `datatable-empty`, `datatable-body`,
`datatable-row-{index}`.

---

## Form tests — assert the payload, and the client-side block

A SnowForm test drives + asserts entirely by test-id (SnowForm emits `field-<name>` per field + `submit-button`).
The two things a form test exists to prove:

- **The exact payload** — capture the request body in the MSW handler and assert it:
  `let sent; server.use(http.post('/api/admin/blogpost', async ({ request }) => { sent = await request.json(); return HttpResponse.json({ ... }); }));`
  then `expect(sent).toEqual({ ... })`.
- **Client-side validation blocks bad input** — type an invalid value, click submit, assert the endpoint was
  **not** called and success did not fire (Zod rejects before the request).

---

## Commands

```bash
pnpm test:bo                    # All back-office tests
pnpm test:bo BlogpostTable      # Pattern matching
```

---

## Common Errors

| Error | Fix |
|-------|-----|
| Unhandled request warning | Add `server.use()` for the endpoint |
| Flaky tests | Await via `findBy*` / `waitFor` for async operations |
| Query returns nothing | You queried translated text — query a `data-testid` instead |
