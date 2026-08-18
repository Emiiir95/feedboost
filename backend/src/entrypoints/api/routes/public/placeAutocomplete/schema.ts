import { z } from '@hono/zod-openapi';

const querySchema = z.object({
  input: z.string().min(1),
  countries: z
    .string()
    .transform((val) => val.split(','))
    .pipe(z.array(z.string().length(2)))
    .optional()
    .default('fr'),
  sessionToken: z.string().uuid().optional(),
});

const responseSchema = z.object({
  suggestions: z.array(
    z.object({
      placeId: z.string(),
      address: z.string(),
    }),
  ),
});

const headersSchema = z.object({
  'accept-language': z.string().optional(),
});

export const placeAutocompleteSchema = {
  query: querySchema,
  response: responseSchema,
  headers: headersSchema,
};
