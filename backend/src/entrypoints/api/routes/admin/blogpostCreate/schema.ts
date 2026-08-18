import { z } from '@hono/zod-openapi';

import { BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

import { BlogpostSchemaParser } from '@/entrypoints/api/serializers/blogpost.serializer';
import { slugSchema } from '@/infrastructure/utils/zod.utils';

export const blogpostCreateSchema = {
  body: z.object({
    slug: slugSchema,
    status: z.nativeEnum(BlogpostStatus),
    title: z.string().min(1).max(100),
    extract: z.string().min(1).max(250),
    content: z.string().min(1).max(10000),
    imageUrl: z.string().url().nullable().optional().default(null),
    videoUrl: z.string().url().nullable().optional().default(null),
    lang: z.string().length(2).default('fr'),
    tags: z.array(z.string()).optional().default([]),
  }),
  response: z.object({
    blogpost: BlogpostSchemaParser,
  }),
};
