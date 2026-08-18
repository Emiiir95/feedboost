import { z } from 'zod';

import { PASSWORD_SERVICE_REGEX } from '@/application/services/password/password.service';

/**
 * Regex patterns for validation
 */
const REGEX_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Password schema
 * Requirements: 6+ chars, 1 uppercase, 1 lowercase
 */
export const passwordSchema = z.string().regex(PASSWORD_SERVICE_REGEX, {
  message: 'customValidation.PASSWORD_COMPLEXITY',
});

/**
 * Slug schema
 */
export const slugSchema = z.string().min(1).max(120).regex(REGEX_SLUG, {
  message: 'customValidation.SLUG_FORMAT',
});

export const stringToEnumArraySchema = (items: z.ZodEnum<[string, ...string[]]>) => {
  return z
    .string()
    .transform((val) => val.split(',').map((item) => item.trim()))
    .pipe(z.array(items));
};

export const booleanFromStringSchema = z
  .string()
  .transform((val) => val === '1' || val === 'true')
  .or(z.number().transform((val) => val === 1))
  .or(z.boolean())
  .default(false);

export const numberOrStringSchema = z.union([z.string().pipe(z.coerce.number()), z.number()]);
