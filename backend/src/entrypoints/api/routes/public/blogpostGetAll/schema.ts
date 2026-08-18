import { z } from '@hono/zod-openapi';

import { BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

import { BlogpostSchemaParser } from '@/entrypoints/api/serializers/blogpost.serializer';
import { numberOrStringSchema } from '@/infrastructure/utils/zod.utils';

export const getAllBlogpostsSchema = {
  query: z.object({
    status: z
      .string()
      .transform((str) => str.split(','))
      .pipe(z.array(z.nativeEnum(BlogpostStatus)))
      .optional(),
    lang: z.string().optional(),
    limit: numberOrStringSchema.optional(),
    offset: numberOrStringSchema.optional(),
  }),
  response: z.object({
    blogposts: z.array(BlogpostSchemaParser),
    totalCount: z.number(),
  }),
};
