import { describe, expect, it } from 'vitest';

import { invitationCreateSchema } from './schema';

describe('invitationCreateSchema', () => {
  describe('body', () => {
    it('should accept valid email', () => {
      const result = invitationCreateSchema.body.safeParse({ email: 'test@example.com' });
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const result = invitationCreateSchema.body.safeParse({ email: 'not-an-email' });
      expect(result.success).toBe(false);
    });

    it('should reject missing email', () => {
      const result = invitationCreateSchema.body.safeParse({});
      expect(result.success).toBe(false);
    });

    it('should reject empty email', () => {
      const result = invitationCreateSchema.body.safeParse({ email: '' });
      expect(result.success).toBe(false);
    });
  });
});
