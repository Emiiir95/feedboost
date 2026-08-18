import { z } from '@hono/zod-openapi';

export const invitationResendSchema = {
  params: z.object({
    id: z.string().uuid(),
  }),
};
