/**
 * ESLint rule to prevent direct Stripe imports in routes and application layer.
 * Use StripeService via DI instead.
 *
 * This rule blocks:
 *   import Stripe from 'stripe'
 *   import { Stripe } from 'stripe'
 *   const Stripe = require('stripe')
 *
 * But allows:
 *   import type Stripe from 'stripe'  (TypeScript type-only imports)
 *
 * Applies to:
 *   - All API routes (src/entrypoints/api/routes/)
 *   - Application layer (src/application/)
 *   - Adapters (src/adapters/)
 *
 * Excludes:
 *   - Test files (*.test.ts, *.spec.ts)
 *   - Mock files (*.mock.ts)
 *   - Infrastructure layer (src/infrastructure/) - where Stripe is legitimately used
 */
module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow direct Stripe imports - use StripeService via DI instead',
      category: 'Best Practices',
      recommended: true,
    },
    messages: {
      noDirectStripeImport:
        'Direct Stripe import is forbidden. Use StripeService via DI container instead (TYPES.StripeService).',
    },
    schema: [],
  },
  create(context) {
    const filename = context.getFilename();

    // Patterns to check
    const isRouteFile = /src\/entrypoints\/api\/routes\/.*\.ts$/.test(filename);
    const isApplicationFile = /src\/application\/.*\.ts$/.test(filename);
    const isAdaptersFile = /src\/adapters\/.*\.ts$/.test(filename);
    const isInfrastructure = /src\/infrastructure\/.*\.ts$/.test(filename);
    const isTestFile = /\.(test|spec)\.ts$/.test(filename);
    const isMockFile = /\.mock\.ts$/.test(filename);

    // Skip test files, mock files, and infrastructure (where Stripe is legitimately used)
    if (isTestFile || isMockFile || isInfrastructure) {
      return {};
    }

    // Only apply to routes, application, and adapters
    if (!isRouteFile && !isApplicationFile && !isAdaptersFile) {
      return {};
    }

    return {
      ImportDeclaration(node) {
        // Check if importing from 'stripe'
        if (node.source.value !== 'stripe') {
          return;
        }

        // Allow type-only imports: import type Stripe from 'stripe'
        if (node.importKind === 'type') {
          return;
        }

        // Check individual specifiers for type-only imports
        const hasValueImport = node.specifiers.some((specifier) => {
          // Default import or namespace import without type
          if (specifier.type === 'ImportDefaultSpecifier' || specifier.type === 'ImportNamespaceSpecifier') {
            return true;
          }
          // Named import - check if it's a type import
          if (specifier.type === 'ImportSpecifier') {
            return specifier.importKind !== 'type';
          }
          return false;
        });

        if (hasValueImport) {
          context.report({
            node,
            messageId: 'noDirectStripeImport',
          });
        }
      },
      // Also catch require('stripe')
      CallExpression(node) {
        if (
          node.callee.name === 'require' &&
          node.arguments.length > 0 &&
          node.arguments[0].type === 'Literal' &&
          node.arguments[0].value === 'stripe'
        ) {
          context.report({
            node,
            messageId: 'noDirectStripeImport',
          });
        }
      },
    };
  },
};
