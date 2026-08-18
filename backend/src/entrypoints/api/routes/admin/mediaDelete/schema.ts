import { z } from '@hono/zod-openapi';

export const mediaDeleteSchema = {
  params: z.object({
    id: z.string().min(1),
  }),
};
