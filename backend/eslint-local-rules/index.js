/**
 * Custom ESLint rules for Feedboost backend
 *
 * This file is loaded by eslint-plugin-local-rules
 * Export format: { 'rule-name': ruleDefinition }
 */
const noDirectStripeImport = require('./no-direct-stripe-import');
const noOnErrorInRoutes = require('./no-on-error-in-routes');
const noTryCatchInOpenapi = require('./no-try-catch-in-openapi');
const requireErrorTranslation = require('./require-error-translation');
const requireDiBinding = require('./require-di-binding');

module.exports = {
  'no-direct-stripe-import': noDirectStripeImport,
  'no-on-error-in-routes': noOnErrorInRoutes,
  'no-try-catch-in-openapi': noTryCatchInOpenapi,
  'require-error-translation': requireErrorTranslation,
  'require-di-binding': requireDiBinding,
};
