import { z } from '@hono/zod-openapi';

export const blogpostDeleteSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
  response: z.object({
    message: z.string(),
  }),
};
