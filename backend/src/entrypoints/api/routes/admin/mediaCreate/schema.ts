import { z } from '@hono/zod-openapi';

import { PublicPictureSchemaParser } from '@/entrypoints/api/serializers/picture.serializer';

export const mediaCreateSchema = {
  body: z.object({
    image: z.instanceof(File).openapi({
      type: 'string',
      format: 'binary',
      description: 'Image file to upload',
    }),
  }),
  response: PublicPictureSchemaParser,
};
