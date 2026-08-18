import { describe, expect, it } from 'vitest';

import { getErrorsFromAPI } from './utils';

describe('getErrorsFromAPI', () => {
  it('should return null for null/undefined input', () => {
    expect(getErrorsFromAPI(null)).toBeNull();
    expect(getErrorsFromAPI(undefined)).toBeNull();
  });

  it('should extract field errors from API response with "errors" key', () => {
    const apiResponse = {
      message: 'La requête est invalide',
      code: 'BAD_REQUEST',
      errors: [
        {
          message: 'Le mot de passe doit contenir au moins 6 caractères, une majuscule et une minuscule',
          code: 'invalid_string',
          path: ['password'],
        },
      ],
    };

    expect(getErrorsFromAPI(apiResponse)).toEqual({
      password: 'Le mot de passe doit contenir au moins 6 caractères, une majuscule et une minuscule',
    });
  });

  it('should extract field errors from API response with "context" key', () => {
    const apiResponse = {
      message: 'La requête est invalide',
      code: 'BAD_REQUEST',
      context: [
        {
          message: "L'email est obligatoire",
          code: 'invalid_type',
          path: ['email'],
        },
      ],
    };

    expect(getErrorsFromAPI(apiResponse)).toEqual({
      email: "L'email est obligatoire",
    });
  });

  it('should handle multiple field errors', () => {
    const apiResponse = {
      message: 'La requête est invalide',
      code: 'BAD_REQUEST',
      errors: [
        { message: 'Le prénom est obligatoire', code: 'too_small', path: ['firstName'] },
        { message: 'Le nom est obligatoire', code: 'too_small', path: ['lastName'] },
        { message: 'Mot de passe invalide', code: 'invalid_string', path: ['password'] },
      ],
    };

    expect(getErrorsFromAPI(apiResponse)).toEqual({
      firstName: 'Le prénom est obligatoire',
      lastName: 'Le nom est obligatoire',
      password: 'Mot de passe invalide',
    });
  });

  it('should handle direct array of errors (legacy format)', () => {
    const errors = [{ message: 'Champ requis', code: 'invalid_type', path: ['name'] }];

    expect(getErrorsFromAPI(errors)).toEqual({
      name: 'Champ requis',
    });
  });

  it('should return null when errors array is empty', () => {
    expect(getErrorsFromAPI({ errors: [] })).toBeNull();
  });

  it('should return null when API response has no errors/context', () => {
    const apiResponse = {
      message: 'Something went wrong',
      code: 'INTERNAL_SERVER_ERROR',
    };

    expect(getErrorsFromAPI(apiResponse)).toBeNull();
  });

  it('should skip errors without a valid path', () => {
    const apiResponse = {
      errors: [
        { message: 'Error without path', code: 'custom' },
        { message: 'Error with empty path', code: 'custom', path: [] },
        { message: 'Valid error', code: 'custom', path: ['field'] },
      ],
    };

    expect(getErrorsFromAPI(apiResponse)).toEqual({
      field: 'Valid error',
    });
  });
});
