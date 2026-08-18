import { describe, it, expect } from 'vitest';
import { z } from 'zod';

import { UpsertEditorialMode } from '@/application/useCases/editorial/upsertEditorial/upsertEditorial.useCase.interface';

import { testZodSchemaWithValidData, testZodSchemaValidationRules } from '@/infrastructure/helpers/testSchema.helper';

import { editorialUpsertSchema } from './schema';

type EditorialUpsertBody = z.infer<typeof editorialUpsertSchema.body>;

const VALID_BODY: EditorialUpsertBody = {
  page: 'home',
  lang: 'fr',
  keys: {
    title: 'Main Title',
    subtitle: 'Subtitle Text',
    description: 'Page description',
  },
  mode: 'complete' as UpsertEditorialMode,
};

describe('editorialUpsertBodySchema', () => {
  testZodSchemaWithValidData(editorialUpsertSchema.body, VALID_BODY, {
    describeName: 'editorialUpsertBodySchema validation',
  });

  testZodSchemaValidationRules(editorialUpsertSchema.body, VALID_BODY, [
    { type: 'required', field: 'lang' },
    { type: 'required', field: 'page' },
    { type: 'required', field: 'keys' },
    { type: 'enum', field: 'mode' },
  ]);

  // Specific tests for keys field validation
  describe('keys field validation', () => {
    it('should validate with empty keys object', () => {
      const result = editorialUpsertSchema.body.safeParse({
        page: 'home',
        lang: 'fr',
        keys: {},
        mode: 'complete',
      });
      expect(result.success).toBe(true);
    });

    it('should validate with minimal keys object', () => {
      const result = editorialUpsertSchema.body.safeParse({
        page: 'home',
        lang: 'fr',
        keys: {
          title: 'Main Title',
        },
        mode: 'complete',
      });
      expect(result.success).toBe(true);
    });

    it('should reject when keys has invalid value type', () => {
      const result = editorialUpsertSchema.body.safeParse({
        page: 'home',
        lang: 'fr',
        keys: {
          title: 123, // Should be string
          subtitle: 'Subtitle Text',
        },
        mode: 'complete',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const errorPath = result.error.issues[0].path;
        expect(errorPath).toEqual(['keys', 'title']);
      }
    });
  });
});
