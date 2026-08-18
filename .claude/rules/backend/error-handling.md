---
paths: ["backend/**"]
---

# Error Handling - Backend

Centralized, typed error handling. Messages are French (i18n).

---

## Philosophy

1. **Use cases throw**: use cases throw `AppError`, no try/catch in endpoints
2. **Global handler**: `appError.middleware` handles every error
3. **Convention over config**: the HTTP status is derived from the error-code prefix

---

## AppErrorCodes - Convention

Format: `{HTTP_PREFIX}_{SUBCODE}` → automatic HTTP status. The prefix→status map is derived from the
prefix (longest prefix wins; unknown → 500).

```typescript
// @/application/errors/app.error.codes
export type HttpErrorPrefix =
  | 'INTERNAL_SERVER_ERROR'  // 500
  | 'BAD_REQUEST'            // 400
  | 'UNAUTHORIZED'           // 401
  | 'FORBIDDEN'              // 403
  | 'NOT_FOUND'              // 404
  | 'CONFLICT'               // 409
  | 'TOO_MANY_REQUESTS';     // 429

type ValidErrorCode = HttpErrorPrefix | `${HttpErrorPrefix}_${string}`;

export const AppErrorCodes = {
  NOT_FOUND_USER: 'NOT_FOUND_USER',                        // → 404
  BAD_REQUEST_INVALID_DATA: 'BAD_REQUEST_INVALID_DATA',    // → 400
  UNAUTHORIZED_TOKEN_EXPIRED: 'UNAUTHORIZED_TOKEN_EXPIRED', // → 401
} as const satisfies Record<string, ValidErrorCode>;
```

---

## Usage in Use Cases

```typescript
import { AppError } from '@/application/errors/app.error';
import { AppErrorCodes } from '@/application/errors/app.error.codes';

export class GetUserUseCase {
  async execute(userId: string): Promise<UserInterface> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError({
        code: AppErrorCodes.NOT_FOUND_USER,
        message: 'User not found',  // Internal message (logs)
        context: { userId },        // Public context (returned to the client)
      });
    }
    return user;
  }
}
```

---

## Endpoints - No Try/Catch

```typescript
userGetOneRoute.openapi(routeDefinition, async (c) => {
  const { id } = c.req.valid('param');
  const user = await getUserUseCase.execute(id);
  return c.json({ user: UserSerializer.serialize(user) }, HttpStatuses.OK);
});

// ❌ NO .onError()  — enforced by eslint-local-rules/no-on-error-in-routes
// ❌ NO try/catch   — enforced by eslint-local-rules/no-try-catch-in-openapi
// The global middleware handles everything
```

---

## i18n Translations

Every error code needs a French message. Translations live at:

```
backend/src/application/i18n/translations/
└── fr/
    ├── errors.json            # AppError messages
    ├── customValidation.json  # business validation messages
    └── success.json           # success messages
```

The translation maps are typed `Record<SupportedLanguage, ...>` (`SupportedLanguage = 'fr'`), so a missing
message is a compile error, and a local ESLint rule (`backend/eslint-local-rules/require-error-translation.js`)
fails lint if an `AppErrorCodes` entry has no message.

**Language detection** (`acceptLanguage.middleware`): query param `?ln=` (GET only, then stripped from the URL)
or the `Accept-Language` header. The middleware sets `c.get('userLanguage')` and a request-scoped
`c.get('translator')` (safe under concurrency). French is the only supported language today.

---

## Workflow: New Error Code

1. **Add** it to `app.error.codes.ts` (`{HTTP_PREFIX}_{SUBCODE}` → status is derived)
2. **Translate** it in `fr/errors.json` (compile + lint enforce its presence)
3. **Use** it in the use case: `throw new AppError({ code: AppErrorCodes.X })`

---

## Summary

| Aspect | Behavior |
|--------|----------|
| HTTP status | Derived from the prefix |
| Translation | Required in `fr/` (TypeScript + `require-error-translation`) |
| Try/catch | Forbidden in endpoints (`no-try-catch-in-openapi`) |
| Handler | Single global middleware (`appError.middleware`) |

**Files**: `application/errors/app.error.codes.ts`, `app.error.ts`,
`entrypoints/api/middlewares/appError/appError.middleware.ts`, `application/i18n/translations/fr/errors.json`
