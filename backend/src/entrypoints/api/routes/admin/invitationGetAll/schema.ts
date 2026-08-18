import { z } from '@hono/zod-openapi';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

export const InvitationSchemaParser = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  role: z.nativeEnum(RoleType),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const invitationGetAllSchema = {
  response: z.object({
    invitations: z.array(InvitationSchemaParser),
  }),
};
