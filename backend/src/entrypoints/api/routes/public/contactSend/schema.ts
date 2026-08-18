import { z } from '@hono/zod-openapi';

export const contactSendSchema = {
  body: z.object({
    fromName: z.string().min(1).max(100),
    fromEmail: z.string().email(),
    message: z.string().min(1).max(2000),
    phone: z.string().optional(),
  }),
  response: z.object({
    success: z.boolean(),
  }),
};
