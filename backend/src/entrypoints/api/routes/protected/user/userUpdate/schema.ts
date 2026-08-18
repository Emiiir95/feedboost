import { z } from '@hono/zod-openapi';

import { PublicUserLiteSchemaPaser } from '@/entrypoints/api/serializers/user.serializer';

export const userUpdateProtectedSchema = {
  body: z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    phoneNumber: z.string().nullable().optional(),
    newsletter: z.boolean().optional(),
    billingAddress: z.string().min(1).nullable().optional(),
    billingAddressComplement: z.string().min(1).nullable().optional(),
    billingCity: z.string().min(1).nullable().optional(),
    billingPostalCode: z.string().nullable().optional(),
    billingCountry: z.string().min(1).nullable().optional(),
  }),
  response: PublicUserLiteSchemaPaser,
};
