import { describe, it, expect } from 'vitest';

import { getEditorialByLangSchema } from './schema';

describe('publicEditorialSchema', () => {
  describe('getEditorialByLangSchema', () => {
    describe('query', () => {
      it('should validate a correct language code', () => {
        const result = getEditorialByLangSchema.query.safeParse({
          lang: 'fr',
          domain: 'ahi',
          page: 'home',
        });
        expect(result.success).toBe(true);
      });

      it('should reject a language code with wrong length', () => {
        const result = getEditorialByLangSchema.query.safeParse({
          lang: 'fra',
          domain: 'ahi',
          page: 'home',
        });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].path).toContain('lang');
        }
      });

      it('should reject when language code is missing', () => {
        const result = getEditorialByLangSchema.query.safeParse({
          domain: 'ahi',
          page: 'home',
        });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].path).toContain('lang');
        }
      });
    });

    describe('response', () => {
      it('should have the correct response structure', () => {
        const schema = getEditorialByLangSchema.response;
        expect(schema).toBeDefined();

        // Test that the schema can parse a valid editorial response
        const validResponse = {
          editorial: {
            lang: 'fr',
            domain: 'test.com',
            page: 'home',
            keys: {
              title: 'Test Title',
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        };

        const result = schema.safeParse(validResponse);
        expect(result.success).toBe(true);
      });
    });
  });
});
