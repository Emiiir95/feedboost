import { defineConfig } from 'orval';

const capitalize = (str: string) => str[0].toUpperCase() + str.slice(1);

// Utilise le premier tag comme collection (Admin, Public, Protected)
const getCollectionTag = (tags: string[]): string => {
  if (tags.length === 0) return 'Default';
  return capitalize(tags[0]);
};

export default defineConfig({
  axios: {
    hooks: {
      afterAllFilesWrite: 'prettier --write'
    },
    input: {
      target: '../../backend/src/entrypoints/api/openApi/openapi.json',
      validation: true
    },
    output: {
      override: {
        title: (title) => `${title}ApiCollection`,
        transformer: (options) => {
          const originalTags = options.tags || [];
          const collectionTag = getCollectionTag(originalTags);

          return {
            ...options,
            tags: [collectionTag]
          };
        }
      },
      client: 'axios',
      httpClient: 'axios',
      mode: 'tags-split',
      target: './api',
      schemas: './models',
      workspace: './src/'
    }
  },
  // reactQuery: {
  //   hooks: {
  //     afterAllFilesWrite: 'prettier --write'
  //   },
  //   input: {
  //     target: '../../backend/src/entrypoints/api/openApi/openapi.json',
  //     validation: true
  //   },
  //   output: {
  //     override: {
  //       transformer: (options) => {
  //         options = {
  //           ...options,
  //           tags: [options.tags[0] || 'Default'],
  //           operationName: options.operationName + 'Api'
  //         };

  //         return options;
  //       },
  //       query: {
  //         usePrefetch: true
  //       }
  //     },
  //     allParamsOptional: true,
  //     urlEncodeParameters: true,
  //     optionsParamRequired: true,
  //     client: 'react-query',
  //     mode: 'tags-split',
  //     target: './',
  //     schemas: './models',
  //     fileExtension: '.query.ts',
  //     workspace: './src/'
  //   }
  // },
  zod: {
    hooks: {
      afterAllFilesWrite: 'prettier --write'
    },
    input: {
      target: '../../backend/src/entrypoints/api/openApi/openapi.json',
      validation: true
    },
    output: {
      override: {
        transformer: (options) => {
          const originalTags = options.tags || [];
          const collectionTag = getCollectionTag(originalTags);

          return {
            ...options,
            tags: [collectionTag],
            operationName: 'zod' + capitalize(options.operationName || '')
          };
        }
      },
      client: 'zod',
      mode: 'tags-split',
      target: './zod',
      schemas: './models',
      workspace: './src/'
    }
  }
});
