/**
 * ESLint rule to forbid .onError() usage in Hono route files.
 *
 * Error handling is managed globally by appErrorMiddleware.
 * Routes should throw AppError and let the middleware handle it.
 *
 * This rule blocks:
 *   routeHandler.onError(...)
 *   app.onError(...)
 *   someRoute.onError(...)
 *
 * Applies to:
 *   - All API route index files (src/entrypoints/api/routes/[any]/index.ts)
 *
 * See: .claude/backend/error-handling.md
 */
module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow .onError() in route files - error handling is managed by appErrorMiddleware',
      category: 'Best Practices',
      recommended: true,
    },
    messages: {
      noOnErrorInRoutes:
        'Usage of .onError() is forbidden in route files. Error handling is managed globally by appErrorMiddleware. ' +
        'Throw AppError from use cases and let the middleware handle it automatically. ' +
        'See: .claude/backend/error-handling.md',
    },
    schema: [],
  },
  create(context) {
    const filename = context.getFilename();

    // Only apply to route index files
    const isRouteIndexFile = /src\/entrypoints\/api\/routes\/.*\/index\.ts$/.test(filename);

    if (!isRouteIndexFile) {
      return {};
    }

    return {
      CallExpression(node) {
        // Check for .onError() calls
        if (
          node.callee.type === 'MemberExpression' &&
          node.callee.property.type === 'Identifier' &&
          node.callee.property.name === 'onError'
        ) {
          context.report({
            node,
            messageId: 'noOnErrorInRoutes',
          });
        }
      },
    };
  },
};
