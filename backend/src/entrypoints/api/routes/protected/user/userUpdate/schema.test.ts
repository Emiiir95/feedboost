import { describe, it, expect } from 'vitest';

import { testZodSchemaWithValidData } from '@/infrastructure/helpers/testSchema.helper';

import { userUpdateProtectedSchema } from './schema';

const VALID_BODY = {
  firstName: 'John',
  lastName: 'Doe',
  phoneNumber: '+33612345678',
  newsletter: true,
  billingAddress: '10 rue de la Paix',
  billingAddressComplement: 'Bât A',
  billingCity: 'Paris',
  billingPostalCode: '75001',
  billingCountry: 'France',
};

describe('userUpdateProtectedSchema.body', () => {
  testZodSchemaWithValidData(userUpdateProtectedSchema.body, VALID_BODY, {
    describeName: 'userUpdateProtectedSchema.body validation',
  });

  it('should accept empty body (all fields optional)', () => {
    const result = userUpdateProtectedSchema.body.safeParse({});
    expect(result.success).toBe(true);
  });

  it('should accept partial updates', () => {
    const result = userUpdateProtectedSchema.body.safeParse({ firstName: 'Jane' });
    expect(result.success).toBe(true);
  });

  it('should accept nullables', () => {
    const result = userUpdateProtectedSchema.body.safeParse({
      phoneNumber: null,
      billingAddress: null,
      billingAddressComplement: null,
      billingCity: null,
      billingPostalCode: null,
      billingCountry: null,
    });
    expect(result.success).toBe(true);
  });

  it('should reject too long firstName', () => {
    const result = userUpdateProtectedSchema.body.safeParse({
      firstName: 'a'.repeat(101),
    });
    expect(result.success).toBe(false);
  });
});
