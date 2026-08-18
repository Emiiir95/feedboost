/**
 * Valid HTTP error prefixes for AppErrorCodes.
 * Each prefix maps to a specific HTTP status code.
 */
export type HttpErrorPrefix =
  | 'INTERNAL_SERVER_ERROR'
  | 'DEPENDENCY_FAILED'
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'PAYMENT_REQUIRED'
  | 'TOO_MANY_REQUESTS';

/**
 * Valid error code format: PREFIX or PREFIX_SUBCODE
 * TypeScript will enforce this pattern at compile time.
 */
type ValidErrorCode = HttpErrorPrefix | `${HttpErrorPrefix}_${string}`;

/**
 * AppErrorCodes with compile-time naming validation.
 * Convention: {HTTP_PREFIX}_{SUBCODE}
 *
 * The `satisfies` ensures all values match the ValidErrorCode pattern.
 * TypeScript will error if a code doesn't follow the convention.
 */
export const AppErrorCodes = {
  // ============================================
  // INTERNAL_SERVER_ERROR (500 equivalent)
  // ============================================
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  INTERNAL_SERVER_ERROR_BLOGPOST_CREATE: 'INTERNAL_SERVER_ERROR_BLOGPOST_CREATE',
  INTERNAL_SERVER_ERROR_BLOGPOST_UPDATE: 'INTERNAL_SERVER_ERROR_BLOGPOST_UPDATE',
  INTERNAL_SERVER_ERROR_EDITORIAL: 'INTERNAL_SERVER_ERROR_EDITORIAL',
  INTERNAL_SERVER_ERROR_INVITATION_CREATE: 'INTERNAL_SERVER_ERROR_INVITATION_CREATE',
  INTERNAL_SERVER_ERROR_INVITATION_DELETE: 'INTERNAL_SERVER_ERROR_INVITATION_DELETE',

  // ============================================
  // BAD_REQUEST (400 equivalent)
  // ============================================
  BAD_REQUEST: 'BAD_REQUEST',
  BAD_REQUEST_INVALID_DATA: 'BAD_REQUEST_INVALID_DATA',
  BAD_REQUEST_INVALID_PASSWORD_COMPLEXITY: 'BAD_REQUEST_INVALID_PASSWORD_COMPLEXITY',
  BAD_REQUEST_MISSING_STRIPE_SIGNATURE: 'BAD_REQUEST_MISSING_STRIPE_SIGNATURE',
  BAD_REQUEST_WEBHOOK_SIGNATURE_VERIFICATION_FAILED: 'BAD_REQUEST_WEBHOOK_SIGNATURE_VERIFICATION_FAILED',

  // ============================================
  // UNAUTHORIZED (401 equivalent)
  // ============================================
  UNAUTHORIZED: 'UNAUTHORIZED',
  UNAUTHORIZED_CURRENT_USER_NOT_FOUND: 'UNAUTHORIZED_CURRENT_USER_NOT_FOUND',
  UNAUTHORIZED_INVALID_TOKEN: 'UNAUTHORIZED_INVALID_TOKEN',
  UNAUTHORIZED_INVALID_JWT: 'UNAUTHORIZED_INVALID_JWT',
  UNAUTHORIZED_TOKEN_NOT_FOUND: 'UNAUTHORIZED_TOKEN_NOT_FOUND',
  UNAUTHORIZED_TOKEN_EXPIRED: 'UNAUTHORIZED_TOKEN_EXPIRED',

  // ============================================
  // PAYMENT_REQUIRED (402 equivalent)
  // ============================================
  PAYMENT_REQUIRED: 'PAYMENT_REQUIRED',
  PAYMENT_REQUIRED_NOT_PAID: 'PAYMENT_REQUIRED_NOT_PAID',

  // ============================================
  // FORBIDDEN (403 equivalent)
  // ============================================
  FORBIDDEN: 'FORBIDDEN',
  FORBIDDEN_MODULE_ACCESS_DENIED: 'FORBIDDEN_MODULE_ACCESS_DENIED',
  FORBIDDEN_NOT_ALLOWED: 'FORBIDDEN_NOT_ALLOWED',
  FORBIDDEN_TOKEN_TYPE_MISMATCH: 'FORBIDDEN_TOKEN_TYPE_MISMATCH',
  FORBIDDEN_TOKEN_USER_MISMATCH: 'FORBIDDEN_TOKEN_USER_MISMATCH',

  // ============================================
  // NOT_FOUND (404 equivalent)
  // ============================================
  NOT_FOUND: 'NOT_FOUND',
  NOT_FOUND_LOGIN: 'NOT_FOUND_LOGIN',
  NOT_FOUND_USER: 'NOT_FOUND_USER',
  NOT_FOUND_BLOGPOST: 'NOT_FOUND_BLOGPOST',
  NOT_FOUND_TAG: 'NOT_FOUND_TAG',
  NOT_FOUND_EDITORIAL: 'NOT_FOUND_EDITORIAL',
  NOT_FOUND_PICTURE: 'NOT_FOUND_PICTURE',
  NOT_FOUND_INVITATION: 'NOT_FOUND_INVITATION',

  // ============================================
  // CONFLICT (409 equivalent)
  // ============================================
  CONFLICT: 'CONFLICT',
  CONFLICT_EMAIL_TAKEN: 'CONFLICT_EMAIL_TAKEN',
  CONFLICT_ACCOUNT_ALREADY_VALIDATED: 'CONFLICT_ACCOUNT_ALREADY_VALIDATED',
  CONFLICT_BLOGPOST_SLUG_EXISTS: 'CONFLICT_BLOGPOST_SLUG_EXISTS',
  CONFLICT_INVITATION_EMAIL_TAKEN: 'CONFLICT_INVITATION_EMAIL_TAKEN',
  CONFLICT_USER_ALREADY_ADMIN: 'CONFLICT_USER_ALREADY_ADMIN',

  // ============================================
  // DEPENDENCY_FAILED (424 equivalent)
  // ============================================
  DEPENDENCY_FAILED: 'DEPENDENCY_FAILED',
  DEPENDENCY_FAILED_GOOGLE_PLACES: 'DEPENDENCY_FAILED_GOOGLE_PLACES',

  // ============================================
  // TOO_MANY_REQUESTS (429 equivalent)
  // ============================================
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  TOO_MANY_REQUESTS_RATE_LIMIT_EXCEEDED: 'TOO_MANY_REQUESTS_RATE_LIMIT_EXCEEDED',
} as const satisfies Record<string, ValidErrorCode>;

/**
 * Type representing any valid AppErrorCode value.
 */
export type AppErrorCodes = (typeof AppErrorCodes)[keyof typeof AppErrorCodes];
