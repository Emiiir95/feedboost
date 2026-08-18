import { describe, it, expect } from 'vitest';

import { testZodSchemaWithValidData, testZodSchemaValidationRules } from '@/infrastructure/helpers/testSchema.helper';

import { userRemoveAdminSchema } from './schema';

const VALID_PARAMS = {
  id: '123e4567-e89b-12d3-a456-426614174000',
};

describe('userRemoveAdminSchema.params', () => {
  testZodSchemaWithValidData(userRemoveAdminSchema.params, VALID_PARAMS, {
    describeName: 'userRemoveAdminSchema.params validation',
  });

  testZodSchemaValidationRules(userRemoveAdminSchema.params, VALID_PARAMS, [{ type: 'required', field: 'id' }]);

  it('should reject invalid UUID format', () => {
    const result = userRemoveAdminSchema.params.safeParse({
      id: 'invalid-uuid',
    });
    expect(result.success).toBe(false);
  });
});
