---
paths: ["backend/**"]
---

# Clean Architecture Backend

Flat, single-tenant backend. All layers live directly under `backend/src/`.

---

## Layout

```
backend/src/
├── domain/              # NO dependency (entities, interfaces, enums)
├── application/         # depends on domain/ only (use cases, services, errors, i18n)
├── adapters/            # depends on domain/ + infrastructure/ (repositories, jobDispatcher, mailSender, ...)
├── infrastructure/      # shared low-level tech (database, mailer, pgboss, stripe, ...)
├── entrypoints/         # HTTP routes, serializers, middlewares, queue workers, scripts
└── configuration/       # DI container (di/types.ts, di/mainContainer.ts), test setup
```

---

## Dependency rules

```typescript
// Allowed
application/ -> domain/
adapters/ -> domain/ + infrastructure/
infrastructure/ -> domain/
entrypoints/ -> all layers

// Forbidden
domain/ -> application/
application/ -> infrastructure/ | adapters/
domain/ -> adapters/
```

**Provider-agnostic domain** — a `domain/` interface carries NO provider term (`stripe`, `postmark`, `pgboss`,
`typeorm`, `QueryRunner`). External services reach the domain through a `domain/interfaces/**` port implemented
in `adapters/`.

---

## Adapter pattern

Domain interfaces are generic; adapters bridge them to infrastructure.

```typescript
// domain/interfaces/adapters/mailSender.interface.ts
export interface MailSenderInterface {
  sendWelcomeEmail(options: SendWelcomeEmailOptions): Promise<void>;
}

// adapters/mailSender/mailSender.ts
export class MailSender implements MailSenderInterface {
  constructor(@inject(TYPES.TemplateMailer) private mailer: TemplateMailerInterface) {}
  async sendWelcomeEmail(options: SendWelcomeEmailOptions): Promise<void> {
    await this.mailer.sendTemplateEmail({ ... });
  }
}
```

---

## Use case structure

Use cases **throw `AppError`** (no `Result<T,E>` wrapper). Business validation lives here, never in the
entrypoint. No authorization inside a use case (that belongs to the router middleware).

```typescript
@injectable()
export class CreateBlogpostUseCase implements CreateBlogpostUseCaseInterface {
  constructor(
    @inject(TYPES.BlogpostRepository) private blogpostRepo: BlogpostRepositoryInterface,
  ) {}

  async execute(input: CreateBlogpostInput): Promise<string> {
    if (!input.title) {
      throw new AppError({ code: AppErrorCodes.BAD_REQUEST_INVALID_DATA });
    }
    const blogpost = BlogpostFactory.create(input);
    await this.blogpostRepo.create(blogpost);
    return blogpost.id;
  }
}
```

**Checklist**: validation in the use case, orchestration via DI, throw `AppError`, write the
`.useCase.test.ts` BEFORE the implementation. Use cases are grouped by business family
(`useCases/{family}/{action}/`), and the class name + its DI symbol carry the family prefix.

**Interface comments**: an interface is a contract — no JSDoc narrating behavior, no ticket refs. The
non-obvious "why" (1-3 lines, English) lives on the implementation.

---

## Entrypoint (API route)

Routes are centralized under `entrypoints/api/routes/{scope}/{action}/`. A handler only validates + calls a
use case.

```typescript
blogpostCreateRoute.openapi(routeDefinition, async (c) => {
  const data = c.req.valid('json');
  const currentUser = c.get('currentUser');
  const useCase = mainContainer.get<CreateBlogpostUseCaseInterface>(TYPES.CreateBlogpostUseCase);
  const id = await useCase.execute({ ...data, createdBy: currentUser.id });
  return c.json(successResponse(c, AppSuccessCodes.BLOGPOST_CREATED, { id }), HttpStatuses.CREATED);
});

// FORBIDDEN: try/catch, .onError(), business calculations, direct repo access
```

---

## OpenAPI helpers

```typescript
import { jsonSuccessResponse, jsonSuccessGetResponse, jsonErrorResponse } from '@/entrypoints/api/helpers/hono.helper';

// GET
responses: { 200: jsonSuccessGetResponse(blogpostListSchema) }

// POST/PUT/DELETE
responses: { 201: jsonSuccessResponse(AppSuccessCodes.BLOGPOST_CREATED, blogpostResponseSchema) }

// Errors
responses: { 404: jsonErrorResponse(AppErrorCodes.NOT_FOUND) }
```

> ⚠️ **Mutation = message required.** Every mutation (POST/PUT/PATCH/DELETE) responds via
> `successResponse(c, AppSuccessCodes.X)` + `jsonSuccessResponse(AppSuccessCodes.X)` → the response carries a
> `message`. The back-office success toast (axios interceptor) fires **only** if the response has a `message`.
> `jsonSuccessGetResponse` (raw data, no `message`) is reserved for GET → no toast.

---

## DI Container

```typescript
// configuration/di/types.ts
export const TYPES = {
  CreateBlogpostUseCase: Symbol.for('CreateBlogpostUseCase'),
  BlogpostRepository: Symbol.for('BlogpostRepository'),
  UserRepository: Symbol.for('UserRepository'),
  MailSender: Symbol.for('MailSender'),
  // ...
};
```

Handlers resolve use cases via `mainContainer.get<...>(TYPES.X)` (`@/configuration/di/mainContainer`). A `TYPES`
symbol must have a matching `bind()` (enforced by `require-di-binding`).

---

## Entities

`domain/entities/` — `user` (User, RoleType), `userToken`, `blogpost`, `editorial`, `picture`, `invitation`.
Persistence maps them as TypeORM `EntitySchema` objects in `infrastructure/database/schema/*.schema.ts` (single
`public` schema — see `database.md`).

**Workflow**: check allowed dependencies → write use case + test → wire DI → validate
(`pnpm lint && pnpm test:be && pnpm build:be`).
