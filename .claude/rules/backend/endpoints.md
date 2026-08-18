---
paths: ["backend/**"]
---

# Creating an Endpoint

Guide to building a complete API endpoint (Clean Architecture, flat single-tenant backend).

---

## Structure

```
domain/
└── interfaces/repositories/{entity}.repository.interface.ts
application/useCases/{family}/{action}/       # grouped by business family
├── {action}.useCase.ts
├── {action}.useCase.interface.ts
└── {action}.useCase.test.ts                  # TDD - write this first!
adapters/repositories/{entity}Repository/
├── {entity}.repository.ts
└── {entity}.repository.mock.ts

entrypoints/api/routes/{scope}/{action}/
├── index.ts                                  # Route + handler
└── schema.ts                                 # Zod validation

entrypoints/api/serializers/{entity}.serializer.ts
```

**Scopes** (each with its own `{scope}.router.ts`): `admin` (auth + ADMIN role), `editor` (ADMIN/EDITOR),
`protected` (auth), `public` (none), `superAdmin` (ops).

---

## Steps

### 1. Use Case Interface

**File**: `application/useCases/blogpost/createBlogpost/createBlogpost.useCase.interface.ts`

```ts
export interface CreateBlogpostOptionsInterface {
  title: string;
  content: string;
  status: BlogpostStatus;
}

export interface CreateBlogpostUseCaseInterface {
  execute(options: CreateBlogpostOptionsInterface): Promise<string>;
}
```

### 2. Use Case Test (TDD - RED)

```ts
describe('CreateBlogpostUseCase', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create blogpost and return id', async () => {
    const repoMock = getBlogpostRepositoryMock();
    const useCase = new CreateBlogpostUseCase(repoMock, getLoggerMock());

    const result = await useCase.execute({ title: 'Test', content: '...', status: 'draft' });

    expect(result).toBeDefined();
    expect(repoMock.create).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Test' }),
    );
  });

  it('should throw on invalid data', async () => {
    const repoMock = getBlogpostRepositoryMock();
    const useCase = new CreateBlogpostUseCase(repoMock, getLoggerMock());

    await expect(useCase.execute({ title: '', content: '' })).rejects.toThrow(AppError);
  });
});
```

### 3. Use Case (GREEN)

```ts
@injectable()
export class CreateBlogpostUseCase implements CreateBlogpostUseCaseInterface {
  constructor(
    @inject(TYPES.BlogpostRepository) private blogpostRepo: BlogpostRepositoryInterface,
    @inject(TYPES.Logger) private logger: LoggerInterface,
  ) {}

  async execute(options: CreateBlogpostOptionsInterface): Promise<string> {
    const id = uuidv4();
    const blogpost: BlogpostInterface = { id, ...options, createdAt: new Date() };

    await this.blogpostRepo.create(blogpost);
    this.logger.debug('Blogpost created', { blogpostId: id });
    return id;
  }
}
```

**No auth in the use case** - pure business logic only.

### 4. Schema (Zod)

**File**: `entrypoints/api/routes/admin/blogpostCreate/schema.ts`

```ts
import { z } from '@hono/zod-openapi';

export const blogpostCreateSchema = {
  body: z.object({
    title: z.string().min(1).max(255),
    content: z.string().min(1),
    status: z.nativeEnum(BlogpostStatus),
  }),
  response: z.object({ id: z.string().uuid() }),
};
```

### 5. Route + Handler

**File**: `entrypoints/api/routes/admin/blogpostCreate/index.ts`

```ts
const blogpostCreateRoute = getHonoApp();

const routeDefinition = createRoute({
  method: 'post',
  path: '/',
  request: { body: { content: { 'application/json': { schema: blogpostCreateSchema.body } } } },
  tags: ['admin', 'blogpost'],
  operationId: 'adminBlogpostCreate',
  responses: {
    201: jsonSuccessResponse(AppSuccessCodes.BLOGPOST_CREATED, blogpostCreateSchema.response),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
  },
});

blogpostCreateRoute.openapi(routeDefinition, async (c) => {
  const data = c.req.valid('json');
  const useCase = mainContainer.get<CreateBlogpostUseCaseInterface>(TYPES.CreateBlogpostUseCase);

  const id = await useCase.execute(data);

  return c.json(successResponse(c, AppSuccessCodes.BLOGPOST_CREATED, { id }), HttpStatuses.CREATED);
});

export { blogpostCreateRoute };
```

`operationId` is `{scope}{Entity}{Action}` (e.g. `adminBlogpostCreate`, `publicBlogpostGetOne`). Import
`mainContainer` from `@/configuration/di/mainContainer`, `TYPES` from `@/configuration/di/types`.

### 6. Router (auth)

**File**: `entrypoints/api/routes/admin/admin.router.ts`

```ts
const adminRouter = getHonoApp();

adminRouter
  .use(authorizationMiddleware({ authorizedRoles: [RoleType.ADMIN], optional: false }))
  .route('/blogpost', blogpostCreateRoute);

export { adminRouter };
```

**Auth in the router, not in the use case.**

### 7. DI Container

```ts
// configuration/di/types.ts
export const TYPES = { CreateBlogpostUseCase: Symbol.for('CreateBlogpostUseCase') };

// configuration/di/useCaseContainer.ts
bind<CreateBlogpostUseCaseInterface>(TYPES.CreateBlogpostUseCase).to(CreateBlogpostUseCase);
```

### 8. Generate SDK

```bash
pnpm generate-sdk
```

---

## Validation

```bash
pnpm test:be <filter> && pnpm typecheck:be
```

Before declaring the work done, run the full backend gate: `pnpm lint && pnpm test:be && pnpm build:be`.

---

## Checklist

- [ ] Use case interface (`*.useCase.interface.ts`)
- [ ] Use case test (`*.useCase.test.ts`) - TDD
- [ ] Use case (`*.useCase.ts`) - no authorization inside
- [ ] Zod schema (`schema.ts`)
- [ ] Route + handler (`index.ts`), `operationId` = `{scope}{Entity}{Action}`
- [ ] Router wires auth
- [ ] DI container (types + binding)
- [ ] Tests pass + build OK
- [ ] `pnpm generate-sdk`
