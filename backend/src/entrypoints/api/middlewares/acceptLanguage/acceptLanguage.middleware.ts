import { createMiddleware } from 'hono/factory';

import { i18n } from '@/application/i18n/i18n';

import { CustomEnvInterface } from '../../loader/getHonoApp';

/**
 * Query parameter name for language override
 * Using 'ln' to avoid conflicts with routes that use 'lang' for business logic
 */
const LANG_QUERY_PARAM = 'ln';

/**
 * Extracts the primary language code (2 letters) from Accept-Language header
 * Examples:
 * - "en-US,en;q=0.9" -> "en"
 * - "fr-FR,fr;q=0.9" -> "fr"
 * - "de" -> "de"
 */
const extractLanguageCode = (acceptLanguage: string): string => {
  // Get the first language tag (before comma)
  const firstLang = acceptLanguage.split(',')[0].trim();

  // Extract the language code (2 letters before the first dash or semicolon)
  const langMatch = firstLang.match(/^([a-z]{2})/i);

  if (langMatch) {
    return langMatch[1].toLowerCase();
  }

  // Fallback to first 2 characters if no match
  return firstLang.substring(0, 2).toLowerCase();
};

/**
 * Middleware to extract user language from:
 * 1. Query parameter `ln` (highest priority, GET requests only) - removed from URL after extraction
 * 2. Accept-Language header (fallback for all requests)
 *
 * The `ln` query parameter is only processed for GET requests because:
 * - GET requests are for reading data where URL manipulation is common (SSR, links)
 * - POST/PUT/DELETE requests should use the Accept-Language header
 * - Modifying URLs for requests with bodies can cause issues with validation
 *
 * Creates a request-scoped translator that is safe for concurrent requests.
 * The translator is stored in context as `translator` and should be used
 * instead of the global i18n instance.
 */
export const acceptLanguageMiddleware = createMiddleware<CustomEnvInterface>(async (c, next) => {
  let languageCode: string | null = null;

  const isGetRequest = c.req.method === 'GET';

  // 1. Check query parameter first (highest priority, GET only)
  if (isGetRequest) {
    const url = new URL(c.req.url);
    const langFromQuery = url.searchParams.get(LANG_QUERY_PARAM);

    if (langFromQuery) {
      languageCode = langFromQuery.toLowerCase();

      // Remove the lang param from URL so validators don't reject it
      url.searchParams.delete(LANG_QUERY_PARAM);

      // Create new Request with cleaned URL (without lang param)
      const cleanedRequest = new Request(url.toString(), {
        method: c.req.raw.method,
        headers: c.req.raw.headers,
      });

      // Replace the raw request in Hono context
      // This ensures subsequent validators don't see the lang param
      (c.req as unknown as { raw: Request }).raw = cleanedRequest;
    }
  }

  // 2. Fall back to Accept-Language header (for all requests, or GET without ln param)
  if (!languageCode) {
    const acceptLanguageHeader = c.req.header('Accept-Language');
    if (acceptLanguageHeader) {
      languageCode = extractLanguageCode(acceptLanguageHeader);
    }
  }

  // Store language code for backward compatibility (used by serializers)
  c.set('userLanguage', languageCode);

  // Create request-scoped translator using i18next.getFixedT()
  // This is safe for concurrent requests - it does NOT modify global state
  const translator = i18n.createScopedTranslator(languageCode);
  c.set('translator', translator);

  await next();
});
