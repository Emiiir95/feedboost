import { z } from '@hono/zod-openapi';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { PublicUserLiteSchemaPaser } from '@/entrypoints/api/serializers/user.serializer';

export const userUpdateSchema = {
  params: z.object({
    id: z
      .string()
      .uuid()
      .openapi({
        param: {
          name: 'id',
          in: 'path',
        },
        example: '550e8400-e29b-41d4-a716-446655440000',
        description: 'User ID',
      }),
  }),
  body: z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phoneNumber: z.string().nullable().optional(),
    role: z.nativeEnum(RoleType).optional(),
    permissions: z.array(z.string()).optional(),
  }),
  response: PublicUserLiteSchemaPaser,
};
