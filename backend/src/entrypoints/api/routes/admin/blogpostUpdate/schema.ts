import { z } from '@hono/zod-openapi';

import { BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

import { BlogpostSchemaParser } from '@/entrypoints/api/serializers/blogpost.serializer';
import { slugSchema } from '@/infrastructure/utils/zod.utils';

export const blogpostUpdateSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z
    .object({
      slug: slugSchema,
      title: z.string().min(1).max(100),
      extract: z.string().min(1).max(250),
      status: z.nativeEnum(BlogpostStatus),
      content: z.string().min(1).max(10000),
      imageUrl: z.string().url().nullable(),
      lang: z.string().length(2),
      domain: z.string().min(1).max(20),
      tags: z.array(z.string()),
      videoUrl: z.string().url().nullable(),
    })
    .partial(),
  response: z.object({
    blogpost: BlogpostSchemaParser,
  }),
};
