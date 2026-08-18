import { z } from '@hono/zod-openapi';

import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';

export const EditorialSchemaParser = z.object({
  page: z.string(),
  lang: z.string(),
  keys: z.record(z.union([z.string(), z.array(z.string()), z.null()])),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type EditorialReponseSchema = z.infer<typeof EditorialSchemaParser>;

export class EditorialSerializer {
  static serialize(editorial: EditorialInterface): EditorialReponseSchema {
    const serializedEditorial = {
      page: editorial.page,
      lang: editorial.lang,
      keys: editorial.keys,
      createdAt: editorial.createdAt.toISOString(),
      updatedAt: editorial.updatedAt.toISOString(),
    };

    return EditorialSchemaParser.parse(serializedEditorial);
  }
}
