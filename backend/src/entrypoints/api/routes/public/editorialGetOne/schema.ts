import { z } from '@hono/zod-openapi';

import { EditorialSchemaParser } from '@/entrypoints/api/serializers/editorial.serializer';

export const getEditorialByLangSchema = {
  query: z
    .object({
      page: z.string().min(1).max(100),
      lang: z
        .string()
        .length(2)
        .transform((val) => val.toLowerCase()),
    })
    .required(),
  response: z.object({
    editorial: EditorialSchemaParser,
  }),
};
