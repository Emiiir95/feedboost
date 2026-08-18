import { z } from 'zod';

import { UserInterface } from '@/domain/entities/user/user.entity.interface';

export const PublicUserLiteSchemaPaser = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(['USER', 'ADMIN', 'EDITOR']),
  permissions: z.array(z.string()),
  phoneNumber: z.string().nullable(),
  newsletter: z.boolean(),
  emailVerified: z.boolean(),
  billingAddress: z.string().nullable(),
  billingAddressComplement: z.string().nullable(),
  billingCity: z.string().nullable(),
  billingPostalCode: z.string().nullable(),
  billingCountry: z.string().nullable(),
  lastLoginAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

const PublicUserSchemaParser = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  role: z.enum(['USER', 'ADMIN', 'EDITOR']),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type PublicUserLite = z.infer<typeof PublicUserLiteSchemaPaser>;
export type PublicUser = z.infer<typeof PublicUserSchemaParser>;

export class UserSerializer {
  static serializeLite(user: UserInterface): PublicUserLite {
    const serializedUser = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      permissions: user.permissions,
      phoneNumber: user.phoneNumber,
      newsletter: user.newsletter,
      emailVerified: user.emailVerified,
      billingAddress: user.billingAddress,
      billingAddressComplement: user.billingAddressComplement,
      billingCity: user.billingCity,
      billingPostalCode: user.billingPostalCode,
      billingCountry: user.billingCountry,
      lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };

    return PublicUserLiteSchemaPaser.parse(serializedUser);
  }

  static serialize(user: UserInterface): PublicUser {
    const serializedUser = {
      id: user.id,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };

    return PublicUserSchemaParser.parse(serializedUser);
  }
}
