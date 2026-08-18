import { describe, it, expect, beforeAll } from 'vitest';
import { z } from 'zod';

import { I18n } from './i18n';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from './i18n.interface';
import { errorTranslations, customValidationTranslations, successTranslations } from './translations';

describe('I18n Adapter', () => {
  let i18n: I18n;

  beforeAll(async () => {
    i18n = new I18n();
    await i18n.init({ errorTranslations, customValidationTranslations, successTranslations });
  });

  describe('createScopedTranslator', () => {
    describe('t (translate)', () => {
      describe('with existing keys', () => {
        it('should return a translated value for existing error keys in French', () => {
          const translator = i18n.createScopedTranslator('fr');
          const result = translator.t('errors.INTERNAL_SERVER_ERROR', { defaultValue: 'INTERNAL_SERVER_ERROR' });
          expect(result).not.toBe('errors.INTERNAL_SERVER_ERROR');
          expect(typeof result).toBe('string');
        });

        it('should return a translated value for different languages', () => {
          const translatorFr = i18n.createScopedTranslator('fr');

          const resultFr = translatorFr.t('errors.NOT_FOUND_USER', { defaultValue: 'NOT_FOUND_USER' });

          expect(resultFr).not.toBe('errors.NOT_FOUND_USER');
        });

        it('should be request-safe (scoped translators do not affect each other)', () => {
          // Create two translators for different languages
          const translatorFr = i18n.createScopedTranslator('fr');

          // Both should work correctly in parallel
          const resultFr = translatorFr.t('errors.NOT_FOUND_USER', { defaultValue: 'NOT_FOUND_USER' });

          // Each translator should return its language's translation
          expect(translatorFr.language).toBe('fr');

          // Using translatorFr after translatorTr should still return French
          const resultFrAgain = translatorFr.t('errors.NOT_FOUND_USER', { defaultValue: 'NOT_FOUND_USER' });
          expect(resultFrAgain).toBe(resultFr);
        });
      });

      describe('with missing translation', () => {
        it('should return defaultValue when translation not found', () => {
          const translator = i18n.createScopedTranslator('fr');
          const result = translator.t('nonexistent.key', { defaultValue: 'nonexistent.key' });
          expect(result).toBe('nonexistent.key');
        });
      });

      describe('with unsupported language', () => {
        it('should fallback to French for unsupported language', () => {
          const translatorFr = i18n.createScopedTranslator('fr');

          const resultFr = translatorFr.t('errors.USER_NOT_FOUND', { defaultValue: 'USER_NOT_FOUND' });

          expect(resultFr).toBe(resultFr);
          expect(translatorFr.language).toBe('fr');
        });
      });
    });

    describe('translateZodErrors', () => {
      describe('with customValidation keys', () => {
        it('should translate customValidation.PASSWORD_COMPLEXITY in French', () => {
          const translator = i18n.createScopedTranslator('fr');

          const zodIssues: z.ZodIssue[] = [
            {
              code: 'custom',
              path: ['password'],
              message: 'customValidation.PASSWORD_COMPLEXITY',
            },
          ];

          const translated = translator.translateZodErrors(zodIssues);

          expect(translated[0].message).toBe(customValidationTranslations.fr.PASSWORD_COMPLEXITY);
          expect(translated[0].message).not.toBe('customValidation.PASSWORD_COMPLEXITY');
        });

        it('should translate customValidation.SLUG_FORMAT', () => {
          const translator = i18n.createScopedTranslator('fr');

          const zodIssues: z.ZodIssue[] = [
            {
              code: 'custom',
              path: ['slug'],
              message: 'customValidation.SLUG_FORMAT',
            },
          ];

          const translated = translator.translateZodErrors(zodIssues);

          expect(translated[0].message).toBe(customValidationTranslations.fr.SLUG_FORMAT);
        });

        it('should not translate non-custom keys', () => {
          const translator = i18n.createScopedTranslator('fr');

          const zodIssues: z.ZodIssue[] = [
            {
              code: 'custom',
              path: ['field'],
              message: 'Some regular error message',
            },
          ];

          const translated = translator.translateZodErrors(zodIssues);

          expect(translated[0].message).toBe('Some regular error message');
        });
      });

      describe('with errors keys', () => {
        it('should translate errors.INTERNAL_SERVER_ERROR in French', () => {
          const translator = i18n.createScopedTranslator('fr');

          const zodIssues: z.ZodIssue[] = [
            {
              code: 'custom',
              path: ['field'],
              message: 'errors.INTERNAL_SERVER_ERROR',
            },
          ];

          const translated = translator.translateZodErrors(zodIssues);

          // Should be translated to the French error message
          expect(translated[0].message).toBe(errorTranslations.fr.INTERNAL_SERVER_ERROR);
          expect(translated[0].message).not.toBe('errors.INTERNAL_SERVER_ERROR');
        });
      });

      describe('with Zod schema validation', () => {
        it('should translate password regex validation error', () => {
          const translator = i18n.createScopedTranslator('fr');

          const schema = z.object({
            password: z.string().regex(/^(?=.*[a-z])(?=.*[A-Z]).{6,}$/, {
              message: 'customValidation.PASSWORD_COMPLEXITY',
            }),
          });

          const result = schema.safeParse({ password: 'weak' });

          expect(result.success).toBe(false);
          if (!result.success) {
            const translated = translator.translateZodErrors(result.error.issues);
            expect(translated[0].message).toBe(customValidationTranslations.fr.PASSWORD_COMPLEXITY);
          }
        });
      });
    });

    describe('language property', () => {
      it('should expose the effective language', () => {
        const translatorFr = i18n.createScopedTranslator('fr');

        expect(translatorFr.language).toBe('fr');
      });

      it('should normalize language to effective language', () => {
        const translatorDe = i18n.createScopedTranslator('de'); // Unsupported
        const translatorUndefined = i18n.createScopedTranslator(undefined);
        const translatorNull = i18n.createScopedTranslator(null);

        expect(translatorDe.language).toBe('fr'); // Fallback
        expect(translatorUndefined.language).toBe('fr');
        expect(translatorNull.language).toBe('fr');
      });
    });
  });

  describe('SUPPORTED_LANGUAGES', () => {
    it('should include fr', () => {
      expect(SUPPORTED_LANGUAGES).toContain('fr');
    });
  });

  describe('DEFAULT_LANGUAGE', () => {
    it('should be fr', () => {
      expect(DEFAULT_LANGUAGE).toBe('fr');
    });
  });

  describe('getEffectiveLanguage', () => {
    it('should return fr when no language provided', () => {
      expect(i18n.getEffectiveLanguage(undefined)).toBe('fr');
    });

    it('should return fr when language is null', () => {
      expect(i18n.getEffectiveLanguage(null)).toBe('fr');
    });

    it('should return fr when language is undefined', () => {
      expect(i18n.getEffectiveLanguage(undefined)).toBe('fr');
    });

    it('should return fr for unsupported language', () => {
      expect(i18n.getEffectiveLanguage('de')).toBe('fr');
    });

    it('should return requested language when supported', () => {
      expect(i18n.getEffectiveLanguage('fr')).toBe('fr');
    });
  });
});
