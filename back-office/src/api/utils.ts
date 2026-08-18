interface ApiContextError {
  message: string;
  code: string;
  path: (string | number)[];
}

/**
 * Type guard to check if an object is an ApiContextError
 */
function isApiContextError(obj: unknown): obj is ApiContextError {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'message' in obj &&
    'path' in obj &&
    typeof (obj as ApiContextError).message === 'string' &&
    Array.isArray((obj as ApiContextError).path)
  );
}

/**
 * Pull the field-error array from either a direct response ({ errors: [...] } or { context: [...] }),
 * a top-level array (legacy format), or an axios error ({ response: { data: { errors|context: [...] } } }).
 * The axios interceptor rejects the unwrapped body, so both the raw error and the unwrapped body reach here.
 */
function extractErrorArray(error: unknown): unknown {
  if (Array.isArray(error)) return error;
  if (typeof error !== 'object' || error === null) return undefined;

  const direct = error as Record<string, unknown>;
  if (Array.isArray(direct.errors)) return direct.errors;
  if (Array.isArray(direct.context)) return direct.context;

  if ('response' in error) {
    const data = (error as { response?: { data?: Record<string, unknown> } }).response?.data;
    if (data) {
      if (Array.isArray(data.errors)) return data.errors;
      if (Array.isArray(data.context)) return data.context;
    }
  }

  return undefined;
}

/**
 * Transform API validation errors to a field errors object.
 * Messages are already translated by the backend.
 * Handles direct responses, top-level arrays, and axios-nested errors; invalid entries are skipped.
 */
export const getErrorsFromAPI = (error: unknown): Record<string, string> | null => {
  if (!error) return null;

  const errors = extractErrorArray(error);
  if (!Array.isArray(errors)) return null;

  const fieldErrors: Record<string, string> = {};

  errors.forEach(err => {
    if (!isApiContextError(err)) return;
    const key = err.path?.[0] as string | undefined;
    if (!key) return;
    // Use the message directly - it's already translated by the backend
    fieldErrors[key] = err.message;
  });

  return Object.keys(fieldErrors).length > 0 ? fieldErrors : null;
};

interface ApiError {
  code?: string;
  message?: string;
  context?: Record<string, unknown>;
}

// Backend error payload ({ code, message, context }) from either an axios error (error.response.data)
// or an already-unwrapped body (the axios interceptor rejects the body).
export const getApiError = (error: unknown): ApiError => {
  if (typeof error !== 'object' || error === null) return {};
  if ('response' in error) {
    const data = (error as { response?: { data?: unknown } }).response?.data;
    if (data && typeof data === 'object') return data as ApiError;
  }
  return error as ApiError;
};

// A NOT_FOUND_* code maps to HTTP 404 on the backend; the interceptor drops the status, so match on the code.
export const isNotFoundError = (error: unknown): boolean => getApiError(error).code?.startsWith('NOT_FOUND') ?? false;
