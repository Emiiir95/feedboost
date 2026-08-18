import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';

import { invitationResendSchema } from './schema';

describe('invitationResendSchema', () => {
  describe('params', () => {
    it('should accept valid UUID', () => {
      const result = invitationResendSchema.params.safeParse({ id: faker.string.uuid() });
      expect(result.success).toBe(true);
    });

    it('should reject invalid UUID', () => {
      const result = invitationResendSchema.params.safeParse({ id: 'not-a-uuid' });
      expect(result.success).toBe(false);
    });

    it('should reject missing id', () => {
      const result = invitationResendSchema.params.safeParse({});
      expect(result.success).toBe(false);
    });

    it('should reject empty id', () => {
      const result = invitationResendSchema.params.safeParse({ id: '' });
      expect(result.success).toBe(false);
    });
  });
});
