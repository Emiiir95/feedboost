module.exports = {
  root: true,
  env: {
    node: true,
  },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: ['tsconfig.json', '../tsconfig.json'],
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint', 'import', 'local-rules'],
  ignorePatterns: ['eslint-local-rules/**', 'scripts/**'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/eslint-recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:@typescript-eslint/recommended-requiring-type-checking',
    'prettier',
    'plugin:prettier/recommended',
    'plugin:import/errors',
    'plugin:import/warnings',
    'plugin:import/typescript',
  ],
  rules: {
    'import/order': [
      'error',
      {
        'newlines-between': 'always',
        groups: ['builtin', 'external', 'internal', ['parent', 'sibling'], 'index', 'object', 'type'],
        pathGroups: [
          {
            pattern: '**/*.interface',
            group: 'internal',
            position: 'before',
          },
          {
            pattern: '**/*.mock',
            group: 'internal',
            position: 'after',
          },
        ],
        alphabetize: {
          order: 'asc',
          caseInsensitive: true,
        },
      },
    ],
    '@typescript-eslint/require-await': 2,
    '@typescript-eslint/unbound-method': 'off',
    'import/newline-after-import': 'error',
    'import/no-duplicates': 'error',
    'import/no-unresolved': 'error',
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['src/*'],
            message: 'Please use alias "@" instead of "src/" for imports.',
          },
        ],
      },
    ],
    'no-console': 'warn',
    eqeqeq: ['error', 'always'],
    'prefer-const': 'error',
    'no-var': 'error',
    curly: ['error', 'all'],
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/naming-convention': [
      'error',
      {
        selector: 'interface',
        format: ['PascalCase'],
        suffix: ['Interface', 'Options'],
      },
    ],
  },
  settings: {
    'import/resolver': {
      alias: {
        map: [['@', './src']],
        extensions: ['.js', '.jsx', '.json', '.ts', '.tsx'],
      },
      node: {
        paths: ['src'],
        extensions: ['.js', '.jsx', '.ts', '.tsx'],
      },
    },
  },
  overrides: [
    {
      // Apply custom Stripe import rule to routes and application layer
      // The rule itself handles file filtering (routes, application, excluding tests/mocks/infrastructure)
      files: ['src/**/*.ts'],
      rules: {
        'local-rules/no-direct-stripe-import': 'error',
      },
    },
    {
      // Require translations for all error and success codes
      // This ensures that every AppErrorCode and AppSuccessCode has translations
      files: ['src/application/errors/app.error.codes.ts', 'src/application/success/app.success.codes.ts'],
      rules: {
        'local-rules/require-error-translation': 'error',
      },
    },
    {
      // Require DI bindings for all Symbols defined in types.ts
      // This ensures that every Symbol has a container.bind() call
      files: ['src/configuration/di/types.ts'],
      rules: {
        'local-rules/require-di-binding': 'error',
      },
    },
    {
      // Apply error handling rules to route files
      // These rules enforce that error handling is managed by appErrorMiddleware
      // See: .claude/backend/error-handling.md
      files: ['src/entrypoints/api/routes/**/index.ts'],
      rules: {
        // DISABLED: .onError() rule - can be used when needed
        // 'local-rules/no-on-error-in-routes': 'error',
        // WARNING: try/catch should be avoided - let appErrorMiddleware handle errors
        'local-rules/no-try-catch-in-openapi': 'warn',
      },
    },
  ],
};
