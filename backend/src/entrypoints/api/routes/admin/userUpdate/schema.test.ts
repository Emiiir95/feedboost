import { describe, it, expect } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { testZodSchemaWithValidData, testZodSchemaValidationRules } from '@/infrastructure/helpers/testSchema.helper';

import { userUpdateSchema } from './schema';

const VALID_PARAMS = {
  id: '123e4567-e89b-12d3-a456-426614174000',
};

const VALID_BODY = {
  firstName: 'John',
  lastName: 'Doe',
  phoneNumber: '+33612345678',
  role: RoleType.ADMIN,
  permissions: ['manage_users', 'manage_content'],
};

describe('userUpdateSchema.params', () => {
  testZodSchemaWithValidData(userUpdateSchema.params, VALID_PARAMS, {
    describeName: 'userUpdateSchema.params validation',
  });

  testZodSchemaValidationRules(userUpdateSchema.params, VALID_PARAMS, [{ type: 'required', field: 'id' }]);

  it('should reject invalid UUID format', () => {
    const result = userUpdateSchema.params.safeParse({
      id: 'invalid-uuid',
    });
    expect(result.success).toBe(false);
  });
});

describe('userUpdateSchema.body', () => {
  testZodSchemaWithValidData(userUpdateSchema.body, VALID_BODY, {
    describeName: 'userUpdateSchema.body validation',
  });

  it('should accept empty body (all fields optional)', () => {
    const result = userUpdateSchema.body.safeParse({});
    expect(result.success).toBe(true);
  });

  it('should accept partial updates', () => {
    const partialUpdate = {
      firstName: 'Jane',
    };
    const result = userUpdateSchema.body.safeParse(partialUpdate);
    expect(result.success).toBe(true);
  });

  it('should accept null phoneNumber', () => {
    const updateData = {
      phoneNumber: null,
    };
    const result = userUpdateSchema.body.safeParse(updateData);
    expect(result.success).toBe(true);
  });

  it('should reject invalid role', () => {
    const result = userUpdateSchema.body.safeParse({
      role: 'INVALID_ROLE',
    });
    expect(result.success).toBe(false);
  });

  it('should reject invalid permissions type', () => {
    const result = userUpdateSchema.body.safeParse({
      permissions: [123],
    });
    expect(result.success).toBe(false);
  });

  it('should accept role with permissions', () => {
    const updateData = {
      role: RoleType.ADMIN,
      permissions: ['manage_users'],
    };
    const result = userUpdateSchema.body.safeParse(updateData);
    expect(result.success).toBe(true);
  });
});
