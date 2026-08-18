/**
 * ESLint rule: require-di-binding
 *
 * Ensures that every Symbol defined in types.ts has a corresponding
 * container.bind(TYPES.XXX) in one of the DI container files.
 *
 * This prevents forgotten bindings that would cause runtime DI errors.
 */

const fs = require('fs');
const path = require('path');

// DI container files to search for bindings
const CONTAINER_FILES = [
  'adaptersContainer.ts',
  'entityContainer.ts',
  'infraContainer.ts',
  'serviceContainer.ts',
  'useCaseContainer.ts',
];

// Cache for container file contents (read once per lint run)
let containerContentsCache = null;

/**
 * Read and cache all container file contents
 */
function getContainerContents(typesFilePath) {
  if (containerContentsCache !== null) {
    return containerContentsCache;
  }

  const diFolder = path.dirname(typesFilePath);
  let allContents = '';

  for (const file of CONTAINER_FILES) {
    const filePath = path.join(diFolder, file);
    try {
      allContents += fs.readFileSync(filePath, 'utf8') + '\n';
    } catch {
      // File doesn't exist, skip
    }
  }

  containerContentsCache = allContents;
  return allContents;
}

/**
 * Check if a symbol has a binding in container files
 * Matches patterns like:
 * - container.bind(TYPES.XXX)
 * - container.bind<...>(TYPES.XXX)
 * - bind(TYPES.XXX as interfaces...)
 * - (TYPES.XXX, ...)  for toConstantValue
 * - TYPES.XXX).to(...)
 */
function hasBinding(symbolName, containerContents) {
  // Escape special regex characters in symbol name
  const escapedName = symbolName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Pattern 1: TYPES.SymbolName followed by ) or as or , or .
  // This covers: bind(TYPES.XXX), bind(TYPES.XXX as ...), (TYPES.XXX, ...), TYPES.XXX).to()
  const bindPattern = new RegExp(`TYPES\\.${escapedName}(?:\\s*[),.]|\\s+as\\s)`, 'g');

  return bindPattern.test(containerContents);
}

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Ensure every DI Symbol in types.ts has a corresponding container binding',
      category: 'Possible Errors',
      recommended: true,
    },
    messages: {
      missingBinding:
        "Symbol '{{ symbolName }}' is defined but has no container.bind() in any DI container file. " +
        'Add a binding in one of: adaptersContainer.ts, entityContainer.ts, infraContainer.ts, serviceContainer.ts, or useCaseContainer.ts',
    },
    schema: [],
  },

  create(context) {
    // Only run on types.ts
    const filename = context.getFilename();
    if (!filename.endsWith('configuration/di/types.ts')) {
      return {};
    }

    // Reset cache for each new lint run on types.ts
    containerContentsCache = null;

    return {
      // Match: PropertyName: Symbol.for('...')
      Property(node) {
        // Check if this is a Symbol.for() call
        if (
          node.value &&
          node.value.type === 'CallExpression' &&
          node.value.callee &&
          node.value.callee.type === 'MemberExpression' &&
          node.value.callee.object &&
          node.value.callee.object.name === 'Symbol' &&
          node.value.callee.property &&
          node.value.callee.property.name === 'for'
        ) {
          const symbolName = node.key.name || node.key.value;

          if (!symbolName) {
            return;
          }

          const containerContents = getContainerContents(filename);

          if (!hasBinding(symbolName, containerContents)) {
            context.report({
              node: node.key,
              messageId: 'missingBinding',
              data: {
                symbolName,
              },
            });
          }
        }
      },
    };
  },
};
