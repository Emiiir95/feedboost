import { z } from 'zod';

type Lang = 'fr' | 'tr';

let isConfigured = false;

const translations = {
  fr: {
    required: 'Champ obligatoire',
    invalidType: 'Type invalide',
    invalidEmail: 'Email invalide',
    invalidUrl: 'URL invalide',
    invalidDate: 'Date invalide',
    invalidRegex: 'Format invalide',
    invalidLiteral: (expected: unknown) => `Valeur attendue : ${JSON.stringify(expected)}`,
    unrecognizedKeys: (keys: string[]) => `Clé(s) non reconnue(s) : ${keys.join(', ')}`,
    tooSmall: (min: number) => `Doit contenir au moins ${min} caractère(s)`,
    tooBig: (max: number) => `Doit contenir au maximum ${max} caractère(s)`,
    tooSmallNumber: (min: number) => `Doit être supérieur ou égal à ${min}`,
    tooBigNumber: (max: number) => `Doit être inférieur ou égal à ${max}`,
    tooSmallArray: (min: number) => `Doit contenir au moins ${min} élément(s)`,
    tooBigArray: (max: number) => `Doit contenir au maximum ${max} élément(s)`,
    notMultipleOf: (multipleOf: number) => `Doit être un multiple de ${multipleOf}`,
    notFinite: 'Doit être un nombre fini',
    invalidEnum: 'Valeur invalide',
    custom: 'Entrée invalide',
  },
  tr: {
    required: 'Zorunlu alan',
    invalidType: 'Geçersiz tip',
    invalidEmail: 'Geçersiz e-posta',
    invalidUrl: 'Geçersiz URL',
    invalidDate: 'Geçersiz tarih',
    invalidRegex: 'Geçersiz format',
    invalidLiteral: (expected: unknown) => `Beklenen değer: ${JSON.stringify(expected)}`,
    unrecognizedKeys: (keys: string[]) => `Tanınmayan anahtar(lar): ${keys.join(', ')}`,
    tooSmall: (min: number) => `En az ${min} karakter içermelidir`,
    tooBig: (max: number) => `En fazla ${max} karakter içermelidir`,
    tooSmallNumber: (min: number) => `${min} veya daha büyük olmalıdır`,
    tooBigNumber: (max: number) => `${max} veya daha küçük olmalıdır`,
    tooSmallArray: (min: number) => `En az ${min} öğe içermelidir`,
    tooBigArray: (max: number) => `En fazla ${max} öğe içermelidir`,
    notMultipleOf: (multipleOf: number) => `${multipleOf}'nin katı olmalıdır`,
    notFinite: 'Sonlu bir sayı olmalıdır',
    invalidEnum: 'Geçersiz değer',
    custom: 'Geçersiz giriş',
  },
} as const;

// Detect the language from the document, fallback 'fr'.
const getLang = (): Lang => {
  if (typeof document !== 'undefined') {
    const lang = document.documentElement.lang;
    if (lang === 'tr') return 'tr';
  }
  return 'fr';
};

const customErrorMap: z.ZodErrorMap = (issue, ctx) => {
  const t = translations[getLang()];

  switch (issue.code) {
    case z.ZodIssueCode.invalid_type:
      if (issue.received === 'undefined') {
        return { message: t.required };
      }
      return { message: t.invalidType };

    case z.ZodIssueCode.invalid_literal:
      return { message: t.invalidLiteral(issue.expected) };

    case z.ZodIssueCode.unrecognized_keys:
      return { message: t.unrecognizedKeys(issue.keys) };

    case z.ZodIssueCode.invalid_string:
      if (issue.validation === 'email') return { message: t.invalidEmail };
      if (issue.validation === 'url') return { message: t.invalidUrl };
      if (issue.validation === 'regex') return { message: t.invalidRegex };
      return { message: ctx.defaultError };

    case z.ZodIssueCode.invalid_date:
      return { message: t.invalidDate };

    case z.ZodIssueCode.too_small:
      if (issue.type === 'string') return { message: t.tooSmall(issue.minimum as number) };
      if (issue.type === 'number') return { message: t.tooSmallNumber(issue.minimum as number) };
      if (issue.type === 'array') return { message: t.tooSmallArray(issue.minimum as number) };
      return { message: t.tooSmall(issue.minimum as number) };

    case z.ZodIssueCode.too_big:
      if (issue.type === 'string') return { message: t.tooBig(issue.maximum as number) };
      if (issue.type === 'number') return { message: t.tooBigNumber(issue.maximum as number) };
      if (issue.type === 'array') return { message: t.tooBigArray(issue.maximum as number) };
      return { message: t.tooBig(issue.maximum as number) };

    case z.ZodIssueCode.not_multiple_of:
      return { message: t.notMultipleOf(issue.multipleOf as number) };

    case z.ZodIssueCode.not_finite:
      return { message: t.notFinite };

    case z.ZodIssueCode.invalid_enum_value:
      return { message: t.invalidEnum };

    case z.ZodIssueCode.custom:
      return { message: t.custom };

    default:
      return { message: ctx.defaultError };
  }
};

export const configureZod = () => {
  if (isConfigured) return;
  z.setErrorMap(customErrorMap);
  isConfigured = true;
};
