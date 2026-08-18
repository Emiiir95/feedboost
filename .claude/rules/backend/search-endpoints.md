---
paths: ["backend/**"]
---

# Search Endpoints - Pagination, Sorting, Filters

## Architecture

```
Repository (buildFindAllQuery + findAll + countFindAll)
    ↓
Use Case (Promise.all to parallelize)
    ↓
Endpoint (Zod schema + handler)
    ↓
SDK → Back-Office (SnowServerDataTable)
```

---

## 1. Repository

**File**: `adapters/repositories/{entity}Repository/{entity}.repository.ts`

```typescript
export interface FindAllParamsInterface {
  status?: 'draft' | 'published';
  limit?: number;
  offset?: number;
  sortBy?: 'updatedAt' | 'createdAt' | 'title';
  sortOrder?: 'ASC' | 'DESC';
  search?: string;
}

export interface BlogpostRepositoryInterface {
  findAll: (params?: FindAllParamsInterface) => Promise<BlogpostInterface[]>;
  countFindAll: (params?: FindAllParamsInterface) => Promise<number>;
}
```

**Implementation**:

```typescript
@injectable()
export class BlogpostRepository {
  // PRIVATE method - builds query with filters (WITHOUT pagination)
  private buildFindAllQuery(params?: FindAllParamsInterface): SelectQueryBuilder<Blogpost> {
    const { status, search } = params ?? {};
    const qb = this.repository.createQueryBuilder('blogpost');

    if (status) qb.andWhere('blogpost.status = :status', { status });
    if (search) qb.andWhere('blogpost.title ILIKE :search', { search: `%${search}%` });

    return qb;
  }

  // Returns paginated items
  async findAll(params?: FindAllParamsInterface): Promise<Blogpost[]> {
    const { limit, offset, sortBy, sortOrder } = params ?? {};
    const qb = this.buildFindAllQuery(params);

    qb.orderBy(`blogpost.${sortBy ?? 'updatedAt'}`, sortOrder ?? 'DESC');
    if (limit) qb.take(limit);
    if (offset) qb.skip(offset);

    return qb.getMany();
  }

  // Returns TOTAL count (without pagination)
  async countFindAll(params?: FindAllParamsInterface): Promise<number> {
    return this.buildFindAllQuery(params).getCount();
  }
}
```

**⚠️ NEVER use `getManyAndCount()`** — it counts after pagination (wrong total). Keep `findAll` and
`countFindAll` separate, both fed by the same private `buildFindAllQuery`.

---

## 2. Use Case

Run both queries in parallel with `Promise.all`:

```typescript
async execute(options): Promise<{ items: Blogpost[]; totalCount: number }> {
  const [items, totalCount] = await Promise.all([
    this.blogpostRepo.findAll(options),
    this.blogpostRepo.countFindAll(options),
  ]);
  return { items, totalCount };
}
```

No auth in the use case — that lives in the router middleware.

---

## 3. Endpoint Schema

```typescript
import { numberOrStringSchema } from '@/infrastructure/utils/zod.utils';

export const blogpostGetAllSchema = {
  query: z.object({
    status: z.enum(['draft', 'published']).optional(),
    limit: numberOrStringSchema.optional(),
    offset: numberOrStringSchema.optional(),
    sortBy: z.enum(['updatedAt', 'createdAt', 'title']).optional(),
    sortOrder: z.enum(['ASC', 'DESC']).optional(),
    search: z.string().optional(),
  }),
  response: z.object({
    items: z.array(BlogpostSchema),
    totalCount: z.number(),
  }),
};
```

Serialize with `serializeForList()` (light payload — no full arrays).

---

## 4. Back-Office

Server-driven table via `SnowServerDataTable` (`@snowpact/snowtable`):

```typescript
const fetchEndpoint = async (params: ServerFetchParams) => {
  const { data } = await AdminApi.adminBlogpostGetAll({
    limit: params.limit,
    offset: params.offset,
    search: params.search,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
  });
  return { items: data.items, totalItemCount: data.totalCount };
};

<SnowServerDataTable
  queryKey={CacheKeys.BLOGPOSTS()}
  fetchServerEndpoint={fetchEndpoint}
  columnConfig={columns}
  enableGlobalSearch
  enablePagination
  enableSorting
/>
```

The fetcher maps backend `totalCount` → table `totalItemCount`.

---

## Checklist

- [ ] Repository: `findAll` + `countFindAll` + private `buildFindAllQuery` (never `getManyAndCount`)
- [ ] Use case: `Promise.all([findAll, countFindAll])`
- [ ] Zod schema with query params (`numberOrStringSchema` for limit/offset)
- [ ] Tests: mock the two repo methods separately
- [ ] `pnpm generate-sdk`
- [ ] Back-office: `SnowServerDataTable`

---

**Reference**: `backend/src/entrypoints/api/routes/admin/userGetAll/`,
`backend/src/entrypoints/api/routes/public/blogpostGetAll/`.
