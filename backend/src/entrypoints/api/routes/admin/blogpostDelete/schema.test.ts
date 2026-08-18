import { describe, it, expect } from 'vitest';

import { testZodSchemaWithValidData, testZodSchemaValidationRules } from '@/infrastructure/helpers/testSchema.helper';

import { blogpostDeleteSchema } from './schema';

const VALID_PARAMS = {
  id: '123e4567-e89b-12d3-a456-426614174000',
};

describe('blogpostDeleteSchema.params', () => {
  testZodSchemaWithValidData(blogpostDeleteSchema.params, VALID_PARAMS, {
    describeName: 'blogpostDeleteSchema.params validation',
  });

  testZodSchemaValidationRules(blogpostDeleteSchema.params, VALID_PARAMS, [{ type: 'required', field: 'id' }]);

  it('should reject invalid UUID format', () => {
    const result = blogpostDeleteSchema.params.safeParse({
      id: 'invalid-uuid',
    });
    expect(result.success).toBe(false);
  });
});
