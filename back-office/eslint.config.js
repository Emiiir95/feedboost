import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'
import prettierPlugin from 'eslint-plugin-prettier'
import importPlugin from 'eslint-plugin-import'

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended, prettier],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      'prettier': prettierPlugin,
      'import': importPlugin,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'off',
        { allowConstantExport: true },
      ],
      'prettier/prettier': 'error',
      'import/order': [
        'error',
        {
          'groups': ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
          'newlines-between': 'always',
          'alphabetize': {
            'order': 'asc',
            'caseInsensitive': true
          }
        }
      ]
    },
  },
  // Convention nudges — all `warn` (never fail lint). One block because ESLint flat config
  // does not merge a shared rule key across objects (last one wins), so every
  // no-restricted-syntax selector lives here. The `ignores` union the per-rule exceptions:
  //   - useQuery/useMutation belong in api/hooks/** (React Query is centralized there)
  //   - <form> → SnowForm (or a <div> action body); SnowForm wraps the native form
  //   - direct axios import/use → the SDK collections; axios is wired only in configs/
  {
    files: ['**/*.{ts,tsx}'],
    ignores: [
      '**/api/hooks/**',
      '**/configs/axios.ts',
      '**/configs/api.ts',
      '**/configs/axiosFailedRequestQueue.ts',
    ],
    rules: {
      'no-restricted-syntax': [
        'warn',
        {
          selector: 'CallExpression[callee.name="useQuery"]',
          message: 'Deplacer useQuery dans api/hooks/use* (React Query est centralise dans api/hooks).'
        },
        {
          selector: 'CallExpression[callee.name="useMutation"]',
          message: 'Deplacer useMutation dans api/hooks/use* (React Query est centralise dans api/hooks).'
        },
        {
          selector: 'JSXElement[openingElement.name.name="form"]',
          message: 'Utiliser SnowForm (ou un <div> pour un formulaire d\'action) au lieu de <form>. Ajouter eslint-disable si vraiment necessaire.'
        },
        {
          selector: 'ImportDeclaration[source.value="axios"]',
          message: 'Utiliser le SDK au lieu d\'axios direct (ex: AdminApi.adminBlogpostGetAll()).'
        },
        {
          selector: 'CallExpression[callee.object.name="axios"]',
          message: 'Utiliser le SDK au lieu d\'axios direct (ex: AdminApi.adminBlogpostGetAll()).'
        }
      ]
    },
  },
)
