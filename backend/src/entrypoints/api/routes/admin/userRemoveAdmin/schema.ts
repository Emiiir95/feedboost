import { z } from '@hono/zod-openapi';

export const userRemoveAdminSchema = {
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
  response: z.object({
    message: z.string(),
    code: z.string(),
  }),
};
