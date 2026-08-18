export enum Language {
  FR = 'fr',
  EN = 'en',
  TR = 'tr',
}

/**
 * Parse Accept-Language header and return the first valid IETF language tag
 * @param acceptLanguage - Accept-Language header value (e.g. "fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7,tr;q=0.6,de;q=0.5")
 * @returns The first valid IETF language tag or null if none found
 *
 * Examples:
 * - "fr-FR,fr;q=0.9,en-US;q=0.8" -> "fr-FR"
 * - "invalid,en-US;q=0.8" -> "en-US"
 * - "invalid" -> null
 */
export function getValidLanguageTag(acceptLanguage: string | null): string | null {
  if (!acceptLanguage) {
    return null;
  }

  // Split by comma and parse each language tag with its q value
  const languages = acceptLanguage.split(',').map((lang) => {
    const [tag, qValue] = lang.trim().split(';q=');
    return {
      tag: tag.trim(),
      q: qValue ? parseFloat(qValue) : 1.0, // Default q value is 1.0
    };
  });

  // Sort by q value (highest first)
  languages.sort((a, b) => b.q - a.q);

  // IETF language tag regex (simplified version)
  // Format: language[-script][-region][-variant]
  // language: 2-3 letters
  // script: 4 letters
  // region: 2 letters or 3 digits
  // variant: 5-8 letters or 4 letters starting with a digit
  const ietfRegex = /^[a-z]{2,3}(-[A-Z]{4})?(-[A-Z]{2}|-[0-9]{3})?(-[a-zA-Z0-9]{5,8}|-[0-9][a-zA-Z0-9]{3})?$/i;

  // Find first valid language tag
  const validLanguage = languages.find((lang) => ietfRegex.test(lang.tag));

  return validLanguage?.tag || null;
}

export function getLanguageFromTag(tag: string | null, defaultLanguage: Language): Language {
  try {
    if (!tag) {
      return defaultLanguage;
    }

    const baseLanguage = tag.toLowerCase().slice(0, 2);

    if (baseLanguage === 'fr') {
      return Language.FR;
    }
    if (baseLanguage === 'en') {
      return Language.EN;
    }
    if (baseLanguage === 'tr') {
      return Language.TR;
    }
    return defaultLanguage;
  } catch (error) {
    return defaultLanguage;
  }
}
