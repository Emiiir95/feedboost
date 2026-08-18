import path from 'path';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    silent: false,
    globals: true,
    environment: 'node',
    globalSetup: './src/configuration/tests/vitest.globalSetup.ts',
    setupFiles: ['./src/configuration/tests/vitest.containers.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'github-actions'],
    },
    include: ['**/*.integration.test.ts', '**/*.repository.test.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/cypress/**'],

    isolate: false,
    maxWorkers: 1,
    sequence: {
      concurrent: false,
    },
    pool: 'forks',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
