import { z } from '@hono/zod-openapi';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

export const invitationCreateSchema = {
  body: z.object({
    email: z.string().email(),
    role: z.nativeEnum(RoleType).optional(),
  }),
};
