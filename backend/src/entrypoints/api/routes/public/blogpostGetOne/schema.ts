import { z } from '@hono/zod-openapi';

import { BlogpostSchemaParser } from '@/entrypoints/api/serializers/blogpost.serializer';

export const getBlogpostSchema = {
  params: z.object({
    idOrSlug: z.string().min(1),
  }),
  response: z.object({
    blogpost: BlogpostSchemaParser,
  }),
};
