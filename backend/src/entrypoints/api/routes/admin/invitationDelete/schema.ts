import { z } from '@hono/zod-openapi';

export const invitationDeleteSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};
