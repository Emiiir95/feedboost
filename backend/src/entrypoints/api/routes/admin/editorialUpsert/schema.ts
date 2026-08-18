import { z } from '@hono/zod-openapi';

import { UpsertEditorialMode } from '@/application/useCases/editorial/upsertEditorial/upsertEditorial.useCase.interface';

export const editorialUpsertSchema = {
  body: z.object({
    page: z.string().min(1).max(100).openapi({
      description: 'Page identifier',
      example: 'home',
    }),
    lang: z
      .string()
      .length(2)
      .transform((val) => val.toLowerCase())
      .openapi({
        description: 'Language code of the editorial',
        example: 'fr',
      }),
    keys: z.record(z.union([z.string(), z.array(z.string()), z.null()])).openapi({
      description: 'Content of the editorial as key-value pairs of strings or string arrays',
      example: {
        title: 'Main Title',
        subtitle: 'Subtitle',
        description: 'Page description',
        contactEmail: 'contact@example.com',
        benefits: ['Benefit 1', 'Benefit 2', 'Benefit 3'],
        features: ['Feature 1', 'Feature 2'],
      },
    }),
    mode: z
      .enum([UpsertEditorialMode.REPLACE, UpsertEditorialMode.COMPLETE])
      .optional()
      .openapi({
        description: 'Update mode: replace (default) or complete (merge with existing keys)',
        example: UpsertEditorialMode.COMPLETE,
      })
      .default(UpsertEditorialMode.COMPLETE),
  }),
};
