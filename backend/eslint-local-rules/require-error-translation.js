/**
 * ESLint rule: require-error-translation
 *
 * Ensures that every code defined in app.error.codes.ts or app.success.codes.ts
 * has a corresponding translation in the respective JSON files.
 *
 * - app.error.codes.ts → errors.json (fr)
 * - app.success.codes.ts → success.json (fr)
 */

const fs = require('fs');
const path = require('path');

// Paths to translation files (relative to backend root)
const TRANSLATIONS_DIR = 'src/application/i18n/translations';

// Languages to check (only French for minimal template)
const LANGUAGES = ['fr'];

/**
 * Load translation keys from a JSON file
 */
function loadTranslationKeys(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const json = JSON.parse(content);
    return new Set(Object.keys(json));
  } catch (error) {
    return null; // File not found or invalid JSON
  }
}

/**
 * Get the backend root directory from a file path
 */
function getBackendRoot(filePath) {
  const parts = filePath.split(path.sep);
  const backendIndex = parts.indexOf('backend');
  if (backendIndex === -1) {
    return null;
  }
  return parts.slice(0, backendIndex + 1).join(path.sep);
}

/**
 * Determine translation type based on filename
 */
function getTranslationType(filename) {
  if (filename.endsWith('app.error.codes.ts')) {
    return { type: 'error', jsonFile: 'errors.json' };
  }
  if (filename.endsWith('app.success.codes.ts')) {
    return { type: 'success', jsonFile: 'success.json' };
  }
  return null;
}

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Require translations for all error and success codes',
      category: 'i18n',
      recommended: true,
    },
    messages: {
      missingTranslation:
        "{{codeType}} code '{{code}}' is missing translation in {{file}}. Add it to {{filePath}}",
      missingTranslationFile: 'Translation file not found: {{filePath}}',
    },
    schema: [],
  },

  create(context) {
    const filename = context.getFilename();
    const translationType = getTranslationType(filename);

    // Only run on app.error.codes.ts or app.success.codes.ts
    if (!translationType) {
      return {};
    }

    const backendRoot = getBackendRoot(filename);
    if (!backendRoot) {
      return {};
    }

    // Load translation files
    const translationFiles = LANGUAGES.map((lang) => ({
      lang,
      path: path.join(backendRoot, TRANSLATIONS_DIR, lang, translationType.jsonFile),
    }));

    const translations = {};
    const missingFiles = [];

    for (const file of translationFiles) {
      const keys = loadTranslationKeys(file.path);
      if (keys === null) {
        missingFiles.push(file);
      } else {
        translations[file.lang] = { keys, path: file.path };
      }
    }

    return {
      // Check each property in the codes object
      Property(node) {
        // We're looking for string literal values in the object
        if (
          node.value &&
          node.value.type === 'Literal' &&
          typeof node.value.value === 'string'
        ) {
          const code = node.value.value;

          // Skip if the code doesn't match expected format (UPPER_CASE_WORDS)
          if (!/^[A-Z][A-Z_]+$/.test(code)) {
            return;
          }

          // Check each translation file
          for (const [lang, data] of Object.entries(translations)) {
            if (!data.keys.has(code)) {
              context.report({
                node: node.value,
                messageId: 'missingTranslation',
                data: {
                  codeType: translationType.type === 'error' ? 'Error' : 'Success',
                  code: code,
                  file: `${lang}/${translationType.jsonFile}`,
                  filePath: data.path,
                },
              });
            }
          }
        }
      },

      // Report missing translation files at the end
      'Program:exit'(node) {
        for (const file of missingFiles) {
          context.report({
            node,
            messageId: 'missingTranslationFile',
            data: {
              filePath: file.path,
            },
          });
        }
      },
    };
  },
};
