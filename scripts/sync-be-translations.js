/**
 * Sync Backend Translations Script
 *
 * This script ensures all AppErrorCodes and AppSuccessCodes have corresponding translations.
 * It will:
 * 1. Check for missing translations
 * 2. Add missing keys with "NEED_TRANSLATION" placeholder
 * 3. Sort entries by prefix order (for errors) or category (for success)
 * 4. Remove obsolete translations
 *
 * Usage: pnpm script:be:sync-translations
 */

const fs = require('fs');
const path = require('path');

// HTTP prefix order for errors (matches the order in app.error.codes.ts)
const HTTP_PREFIX_ORDER = [
  'INTERNAL_SERVER_ERROR', // 500
  'BAD_REQUEST', // 400
  'UNAUTHORIZED', // 401
  'PAYMENT_REQUIRED', // 402
  'FORBIDDEN', // 403
  'NOT_FOUND', // 404
  'CONFLICT', // 409
  'DEPENDENCY_FAILED', // 424
  'TOO_MANY_REQUESTS', // 429
];

// Success codes: ENTITY first, then alphabetically by prefix
const SUCCESS_PRIORITY_PREFIX = 'ENTITY';

const PLACEHOLDER = 'NEED_TRANSLATION';

// Paths - relative to project root
const PROJECT_ROOT = path.resolve(__dirname, '..');
const BACKEND_DIR = path.join(PROJECT_ROOT, 'backend');
const ERROR_CODES_FILE = path.join(BACKEND_DIR, 'src/modules/shared/application/errors/app.error.codes.ts');
const SUCCESS_CODES_FILE = path.join(BACKEND_DIR, 'src/modules/shared/application/success/app.success.codes.ts');
const TRANSLATIONS_DIR = path.join(BACKEND_DIR, 'src/modules/shared/application/translations');
const LANGUAGES = ['fr', 'tr'];

/**
 * Extract codes from a TypeScript file
 */
function extractCodes(filePath, objectName) {
  const content = fs.readFileSync(filePath, 'utf-8');

  // Match all string values in the object
  const matches = content.match(/'([A-Z_]+)'/g);
  if (!matches) {
    throw new Error(`Could not extract codes from ${filePath}`);
  }

  // Get unique codes (since key and value are same)
  const codes = [...new Set(matches.map((m) => m.replace(/'/g, '')))];

  return codes;
}

/**
 * Get the HTTP prefix for an error code
 */
function getErrorPrefix(code) {
  for (const prefix of HTTP_PREFIX_ORDER) {
    if (code === prefix || code.startsWith(`${prefix}_`)) {
      return prefix;
    }
  }
  return 'UNKNOWN';
}

/**
 * Get the prefix for a success code (first part before underscore)
 */
function getSuccessPrefix(code) {
  const underscoreIndex = code.indexOf('_');
  if (underscoreIndex === -1) {
    return code;
  }
  return code.substring(0, underscoreIndex);
}

/**
 * Sort error codes by HTTP prefix order, then alphabetically within prefix
 */
function sortErrorCodes(codes) {
  return codes.sort((a, b) => {
    const prefixA = getErrorPrefix(a);
    const prefixB = getErrorPrefix(b);

    const orderA = HTTP_PREFIX_ORDER.indexOf(prefixA);
    const orderB = HTTP_PREFIX_ORDER.indexOf(prefixB);

    // Handle UNKNOWN prefix (should go last)
    const effectiveOrderA = orderA === -1 ? HTTP_PREFIX_ORDER.length : orderA;
    const effectiveOrderB = orderB === -1 ? HTTP_PREFIX_ORDER.length : orderB;

    if (effectiveOrderA !== effectiveOrderB) {
      return effectiveOrderA - effectiveOrderB;
    }

    // Within same prefix, sort alphabetically
    return a.localeCompare(b);
  });
}

/**
 * Sort success codes: ENTITY first, then alphabetically by prefix, then alphabetically within prefix
 */
function sortSuccessCodes(codes) {
  return codes.sort((a, b) => {
    const prefixA = getSuccessPrefix(a);
    const prefixB = getSuccessPrefix(b);

    // ENTITY always first
    if (prefixA === SUCCESS_PRIORITY_PREFIX && prefixB !== SUCCESS_PRIORITY_PREFIX) {
      return -1;
    }
    if (prefixB === SUCCESS_PRIORITY_PREFIX && prefixA !== SUCCESS_PRIORITY_PREFIX) {
      return 1;
    }

    // Then sort alphabetically by prefix
    if (prefixA !== prefixB) {
      return prefixA.localeCompare(prefixB);
    }

    // Within same prefix, sort alphabetically
    return a.localeCompare(b);
  });
}

/**
 * Read translation file
 */
function readTranslations(lang, type) {
  const filePath = path.join(TRANSLATIONS_DIR, lang, `${type}.json`);
  if (!fs.existsSync(filePath)) {
    return {};
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

/**
 * Write translation file with proper formatting and group spacing
 */
function writeTranslations(lang, type, translations, getPrefix) {
  const filePath = path.join(TRANSLATIONS_DIR, lang, `${type}.json`);

  // Build JSON manually to add blank lines between groups
  const lines = ['{'];
  const entries = Object.entries(translations);
  let currentPrefix = null;

  entries.forEach(([key, value], index) => {
    const prefix = getPrefix(key);

    // Add blank line when prefix changes (except for first entry)
    if (currentPrefix !== null && prefix !== currentPrefix) {
      lines.push('');
    }
    currentPrefix = prefix;

    const comma = index < entries.length - 1 ? ',' : '';
    const escapedValue = JSON.stringify(value);
    lines.push(`  "${key}": ${escapedValue}${comma}`);
  });

  lines.push('}');

  const content = lines.join('\n') + '\n';
  fs.writeFileSync(filePath, content, 'utf-8');
}

/**
 * Sync translations for a specific type (errors or success)
 */
function syncTranslationsForType(type, codesFile, sortFn, getPrefixFn, specialKeys = []) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Syncing ${type.toUpperCase()} translations`);
  console.log('='.repeat(60));

  console.log(`\nExtracting codes from ${path.basename(codesFile)}...`);
  const codes = extractCodes(codesFile);
  console.log(`   Found ${codes.length} codes\n`);

  // Add special keys that are in translation files but not in code
  const allCodes = [...codes, ...specialKeys];
  const sortedCodes = sortFn(allCodes);

  for (const lang of LANGUAGES) {
    console.log(`Processing ${lang.toUpperCase()}...`);

    const currentTranslations = readTranslations(lang, type);
    const currentKeys = new Set(Object.keys(currentTranslations));

    // Find missing and obsolete keys
    const missing = [];
    const obsolete = [];

    for (const code of sortedCodes) {
      if (!currentKeys.has(code)) {
        missing.push(code);
      }
    }

    for (const key of currentKeys) {
      if (!sortedCodes.includes(key)) {
        obsolete.push(key);
      }
    }

    // Build new translations object in sorted order
    const newTranslations = {};

    for (const code of sortedCodes) {
      if (currentTranslations[code]) {
        newTranslations[code] = currentTranslations[code];
      } else {
        newTranslations[code] = PLACEHOLDER;
      }
    }

    // Report changes
    if (missing.length > 0) {
      console.log(`   + Adding ${missing.length} missing translations:`);
      for (const code of missing) {
        console.log(`      - ${code}`);
      }
    }

    if (obsolete.length > 0) {
      console.log(`   - Removing ${obsolete.length} obsolete translations:`);
      for (const code of obsolete) {
        console.log(`      - ${code}`);
      }
    }

    if (missing.length === 0 && obsolete.length === 0) {
      console.log('   All translations are in sync');
    }

    // Write updated translations
    writeTranslations(lang, type, newTranslations, getPrefixFn);
    console.log(`   Saved ${lang}/${type}.json\n`);
  }

  return { codes: sortedCodes };
}

/**
 * Check for placeholder translations
 */
function checkPlaceholders() {
  console.log('\n' + '='.repeat(60));
  console.log('Checking for placeholder translations');
  console.log('='.repeat(60));

  let hasPlaceholders = false;
  const types = ['errors', 'success'];

  for (const type of types) {
    for (const lang of LANGUAGES) {
      const translations = readTranslations(lang, type);
      const placeholders = Object.entries(translations)
        .filter(([, value]) => value === PLACEHOLDER)
        .map(([key]) => key);

      if (placeholders.length > 0) {
        hasPlaceholders = true;
        console.log(`\n   ${lang.toUpperCase()}/${type}.json: ${placeholders.length} placeholder(s) need translation:`);
        for (const key of placeholders) {
          console.log(`      - ${key}`);
        }
      }
    }
  }

  if (!hasPlaceholders) {
    console.log('\n   No placeholders found - all translations are complete!');
  }

  return hasPlaceholders;
}

/**
 * Main sync function
 */
function syncTranslations() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║          Backend Translation Sync Script                   ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  // Sync error translations
  syncTranslationsForType('errors', ERROR_CODES_FILE, sortErrorCodes, getErrorPrefix);

  // Sync success translations
  syncTranslationsForType('success', SUCCESS_CODES_FILE, sortSuccessCodes, getSuccessPrefix);

  // Check for placeholders
  const hasPlaceholders = checkPlaceholders();

  console.log('\n' + '='.repeat(60));
  console.log('Done!');
  console.log('='.repeat(60));

  if (hasPlaceholders) {
    console.log('\n⚠️  Some translations need attention. Please update the placeholder values.');
    process.exit(1);
  }
}

// Run
syncTranslations();
