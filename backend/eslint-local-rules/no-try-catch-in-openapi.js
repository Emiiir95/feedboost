/**
 * ESLint rule to warn about try/catch usage in .openapi() handlers.
 *
 * Error handling is managed globally by appErrorMiddleware.
 * Routes should throw AppError and let the middleware handle it.
 *
 * This rule warns on:
 *   routeHandler.openapi(route, async (c) => {
 *     try { ... } catch { ... }  // <- warning
 *   })
 *
 * Applies to:
 *   - All API route index files (src/entrypoints/api/routes/[any]/index.ts)
 *
 * See: .claude/backend/error-handling.md
 */
module.exports = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Warn about try/catch in .openapi() handlers - error handling is managed by appErrorMiddleware',
      category: 'Best Practices',
      recommended: true,
    },
    messages: {
      noTryCatchInOpenapi:
        'Avoid try/catch in .openapi() handlers. Error handling is managed globally by appErrorMiddleware. ' +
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

    // Track if we're inside an .openapi() handler
    let insideOpenapiHandler = false;
    const openapiHandlerStack = [];

    return {
      // Detect entering .openapi() call
      CallExpression(node) {
        if (
          node.callee.type === 'MemberExpression' &&
          node.callee.property.type === 'Identifier' &&
          node.callee.property.name === 'openapi'
        ) {
          // Find the handler function (usually the second argument)
          const handlerArg = node.arguments.find(
            (arg) =>
              arg.type === 'ArrowFunctionExpression' ||
              arg.type === 'FunctionExpression'
          );
          if (handlerArg) {
            openapiHandlerStack.push(handlerArg);
          }
        }
      },

      // Check for try statements
      TryStatement(node) {
        // Check if this try statement is inside any of the tracked openapi handlers
        for (const handler of openapiHandlerStack) {
          if (isNodeInsideHandler(node, handler)) {
            context.report({
              node,
              messageId: 'noTryCatchInOpenapi',
            });
            break;
          }
        }
      },

      // Clean up when leaving the file
      'Program:exit'() {
        openapiHandlerStack.length = 0;
      },
    };

    /**
     * Check if a node is inside a handler function
     */
    function isNodeInsideHandler(node, handler) {
      let parent = node.parent;
      while (parent) {
        if (parent === handler) {
          return true;
        }
        parent = parent.parent;
      }
      return false;
    }
  },
};
