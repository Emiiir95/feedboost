import customValidationFr from './fr/customValidation.json';
import errorsFr from './fr/errors.json';
import successFr from './fr/success.json';

/**
 * Translation validation is now handled by ESLint rule: require-error-translation
 * See: backend/eslint-local-rules/require-error-translation.js
 *
 * This ensures that every error code in app.error.codes.ts has a translation
 * in fr/errors.json at lint time.
 */

export const errorTranslations = {
  fr: errorsFr,
};

export const customValidationTranslations = {
  fr: customValidationFr,
};

export const successTranslations = {
  fr: successFr,
};
