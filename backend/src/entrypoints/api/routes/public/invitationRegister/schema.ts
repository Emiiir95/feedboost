import { z } from '@hono/zod-openapi';

import { passwordSchema } from '@/infrastructure/utils/zod.utils';

export const invitationRegisterSchema = {
  body: z.object({
    invitationId: z.string().uuid(),
    // These fields are optional when user already exists
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    password: passwordSchema.optional(),
    phoneNumber: z.string().nullable().optional().default(null),
  }),
};
