import { z } from '@hono/zod-openapi';

import { BlogpostInterface, BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

export const BlogpostSchemaParser = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  extract: z.string(),
  content: z.string(),
  status: z.nativeEnum(BlogpostStatus),
  imageUrl: z.string().nullable(),
  videoUrl: z.string().nullable(),
  lang: z.string(),
  tags: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type BlogpostReponseSchema = z.infer<typeof BlogpostSchemaParser>;

export class BlogpostSerializer {
  static serialize(blogpost: BlogpostInterface): BlogpostReponseSchema {
    const serializedBlogpost = {
      id: blogpost.id,
      slug: blogpost.slug,
      title: blogpost.title,
      extract: blogpost.extract,
      content: blogpost.content,
      status: blogpost.status,
      imageUrl: blogpost.imageUrl ?? null,
      videoUrl: blogpost.videoUrl ?? null,
      lang: blogpost.lang,
      tags: blogpost.tags ?? [],
      createdAt: blogpost.createdAt.toISOString(),
      updatedAt: blogpost.updatedAt.toISOString(),
    };

    return BlogpostSchemaParser.parse(serializedBlogpost);
  }
}
