import { z } from '@hono/zod-openapi';

import { PublicPictureSchemaParser } from '@/entrypoints/api/serializers/picture.serializer';

export const getAllMediaSchema = {
  response: z.object({
    pictures: z.array(PublicPictureSchemaParser),
  }),
};
