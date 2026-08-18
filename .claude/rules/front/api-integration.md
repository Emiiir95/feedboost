---
paths: ["back-office/**","webapp/**"]
---

# API Integration - Frontend

SDK auto-generated (Orval) from the backend OpenAPI. **NEVER call axios directly** — use the SDK collections.

---

## Generating the SDK

```bash
pnpm generate-sdk   # Backend → openapi.json → TypeScript SDK
```

```
packages/sdk/src/
├── api/           # API callers, one folder per scope: admin / protected / public
├── zod/           # Zod form schemas (zodAdminXxxBody) — the mandatory source for forms
├── models/        # TypeScript types
└── index.ts       # Collection getters + re-exports
```

Form Zod schemas always come from the SDK (`zodAdminBlogpostCreateBody`, …) — never hand-built.

---

## Configuration

Collections are bound once over the shared axios instance:

```typescript
// back-office/src/configs/api.ts
import { getAdminApiCollection, getPublicApiCollection, getProtectedApiCollection } from '@packages/sdk/src';
import axios from 'axios';

export const AdminApi = getAdminApiCollection(axios);
export const PublicApi = getPublicApiCollection(axios);
export const ProtectedApi = getProtectedApiCollection(axios);
```

| Collection | Usage | Auth |
|------------|-------|------|
| `AdminApi` | Back-office admin | Yes |
| `ProtectedApi` | Authenticated endpoints | Yes |
| `PublicApi` | Public endpoints (webapp SSR/CSR) | No |

The webapp (Next.js) instantiates only the collections it needs (`PublicApi`, `ProtectedApi`). Method names
follow `{scope}{Entity}{Action}` (`adminBlogpostGetAll`, `publicBlogpostGetOne`).

---

## React Query

### CacheKeys

Keys are centralized in the `CacheKeys` factory (`back-office/src/configs/cacheKeys.ts`) — never inline arrays.

```typescript
export const CacheKeys = {
  BLOGPOSTS: () => ['blogposts'] as const,
  BLOGPOST: (id: string) => ['blogposts', 'detail', id] as const,
};
```

### Hook Pattern

Hooks live in `back-office/src/api/hooks/use{Entity}.ts`.

```typescript
// QUERY (GET) — queryFn unwraps the named payload from the envelope
export const useBlogposts = () => {
  return useQuery({
    queryKey: CacheKeys.BLOGPOSTS(),
    queryFn: async () => {
      const { data } = await AdminApi.adminBlogpostGetAll();
      return data.blogposts;
    },
  });
};

// MUTATION (POST/PUT/DELETE)
export const useCreateBlogpost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body) => {
      const { data } = await AdminApi.adminBlogpostCreate(body);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOSTS() });
    },
  });
};
```

**Return shape (rule):** the `queryFn`/`mutationFn` always destructures `{ data }` from the SDK call, then
returns the **unwrapped payload** (`return data.blogposts`), or `data` whole when the response object *is* the
payload. Never return the raw axios response.

---

## SSR (webapp, Next.js)

Prefetch public data on the server and seed the cache:

```typescript
export const prefetchBlogposts = async (queryClient: QueryClient) => {
  const { data } = await PublicApi.publicBlogpostGetAll({}, getSSRAxiosConfig(queryClient));
  queryClient.setQueryData(CacheKeys.BLOGPOSTS(), data.blogposts);
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const dehydratedState = await prefetchQueries(context, async (client) => {
    await prefetchBlogposts(client);
  }, {});
  return { props: { dehydratedState, ...translations } };
};
```

---

## Error handling & toasts

The backend translates every message. The back-office axios interceptor (`back-office/src/configs/axios.ts`)
auto-fires toasts from the backend `message` — never toast manually.

The interceptor also **auto-injects** `Authorization` (JWT) and `Accept-Language` on every request, supports a
`skipToast` flag for background calls, and handles **401 refresh** (single-flight: parks concurrent 401s, calls
refresh, replays once; a 401 after retry → logout).

### Reading an error code in a handler

The interceptor rejects with the **unwrapped body** (`{ code, message, context }`), not an `AxiosError` — read
the backend code via **`getApiError(err).code`** (or `isNotFoundError(err)`), both from `@/api/utils`.

---

## Anti-patterns

```typescript
// ❌ direct axios
await axios.get('/api/admin/blogpost');
// ✅ SDK
await AdminApi.adminBlogpostGetAll();

// ❌ useEffect + useState
const [data, setData] = useState([]);
useEffect(() => { api.get().then(setData) }, []);
// ✅ React Query
const { data } = useBlogposts();

// ❌ hardcoded query keys
queryKey: ['blogposts', 'detail', id]
// ✅ factory
queryKey: CacheKeys.BLOGPOST(id)
```

---

## References

- **SDK**: `packages/sdk/src/`
- **Generation**: `pnpm generate-sdk`
- **Back-office axios**: `back-office/src/configs/axios.ts`
