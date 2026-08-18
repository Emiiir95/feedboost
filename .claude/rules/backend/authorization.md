---
paths: ["backend/**"]
---

# Authorization Backend

## Philosophy

**Authorization is handled by the routers/entrypoints, NEVER by the use cases.**

```
Router (gatekeeper)             Use Case (business logic)
    |                               |
    | authorizationMiddleware       | No auth checks
    |------------------------------>| Runs the business logic (callable from any context)
```

**Why?**
- A use case = business logic, callable from any context
- The entrypoint = the gatekeeper that checks access before calling the use case
- Clear separation: security != business logic

---

## authorizationMiddleware

File: `entrypoints/api/middlewares/authorization/authorization.middleware.ts`

```typescript
interface AuthorizationOptions {
  authorizedRoles?: RoleType[];  // Restrict to given roles (USER | ADMIN | EDITOR)
  optional?: boolean;            // Allow unauthenticated requests
}
```

Behavior:
- Reads the decoded JWT from context (set by the global authentication middleware).
- No JWT + `optional` → sets `currentUser` to `undefined` and continues; otherwise throws `UNAUTHORIZED`.
- Loads the user via `GetUserUseCase`; missing user → `UNAUTHORIZED` (or continues as `undefined` when `optional`).
- If `authorizedRoles` is set, rejects with `FORBIDDEN` when `!authorizedRoles.includes(user.role)`.
- Sets `currentUser` on the context, read in handlers via `c.get('currentUser')`.

```typescript
adminRouter.use(authorizationMiddleware({ authorizedRoles: [RoleType.ADMIN], optional: false }));
editorRouter.use(authorizationMiddleware({ authorizedRoles: [RoleType.ADMIN, RoleType.EDITOR], optional: false }));
protectedRouter.use(authorizationMiddleware({ optional: false }));
publicRouter.use(authorizationMiddleware({ optional: true }));
```

---

## Router Structure

```
entrypoints/api/routes/
├── admin/       -> authorizationMiddleware({ authorizedRoles: [RoleType.ADMIN], optional: false })
├── editor/      -> authorizationMiddleware({ authorizedRoles: [RoleType.ADMIN, RoleType.EDITOR] })
├── protected/   -> authorizationMiddleware({ optional: false })
├── public/      -> authorizationMiddleware({ optional: true })
└── superAdmin/  -> super-admin router (queue dashboard, ops)
```

---

## Simplified Endpoints

```typescript
// CORRECT - The endpoint trusts the middleware
blogpostCreateRoute.openapi(route, async (c) => {
  const data = c.req.valid('json');
  const currentUser = c.get('currentUser');  // Guaranteed on non-optional routes

  const useCase = mainContainer.get(TYPES.CreateBlogpostUseCase);
  await useCase.execute({ ...data, createdBy: currentUser.id });

  return c.json(successResponse(c, AppSuccessCodes.BLOGPOST_CREATED), HttpStatuses.CREATED);
});

// FORBIDDEN - Manual checks inside the endpoint
if (!currentUser) return c.json({ error: 'Unauthorized' }, 401);
if (currentUser.role !== RoleType.ADMIN) return c.json({ error: 'Forbidden' }, 403);
```

> On `optional` (public) routes the middleware sets `currentUser` to `undefined` when unauthenticated — handle
> that case explicitly.

---

## Use Cases - No Auth

```typescript
// CORRECT - Use case with no auth check
export class CreateBlogpostUseCase {
  async execute(input: CreateBlogpostInput): Promise<Blogpost> {
    const blogpost = BlogpostFactory.create(input);
    return this.blogpostRepo.save(blogpost);
  }
}

// FORBIDDEN - Use case with an auth check
export class CreateBlogpostUseCase {
  async execute(input: CreateBlogpostInput, currentUser: User): Promise<Blogpost> {
    if (currentUser.role !== RoleType.ADMIN) throw new AppError({ code: 'FORBIDDEN' });  // NO!
  }
}
```

Rare exception: a rule that keys off the role is business logic, not authorization — e.g. "an admin edits any
post, a user only their own". That may live in the use case.

---

## User Roles

Authorization keys off `role` (an enum):

```typescript
enum RoleType {
  USER = 'USER',
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
}

interface UserInterface {
  role: RoleType;
  // ...
}
```

| Route | Access |
|-------|--------|
| `/admin/*` | `role === ADMIN` |
| `/editor/*` | `role` in `{ ADMIN, EDITOR }` |
| `/protected/*` | Any authenticated user |
| `/public/*` | Everyone (JWT optional) |

---

## Key Files

- **authorizationMiddleware**: `entrypoints/api/middlewares/authorization/`
- **Routers**: `entrypoints/api/routes/{admin,editor,protected,public,superAdmin}/`
