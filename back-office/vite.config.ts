import path from 'path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react-swc';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, type PluginOption } from 'vite';

import { version } from '../package.json';

const isAnalyze = process.env.ANALYZE === 'true';

// https://vite.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  plugins: [
    react(),
    tailwindcss(),
    isAnalyze &&
      (visualizer({
        open: true,
        filename: 'dist/stats.html',
        gzipSize: true,
        brotliSize: true,
        template: 'treemap', // 'sunburst', 'network', 'treemap', 'raw-data'
      }) as PluginOption),
  ].filter(Boolean),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@radix-ui') || id.includes('lucide-react') || id.includes('@tabler/icons'))
              return 'vendor-ui';
            if (id.includes('@tanstack')) return 'vendor-query';
            if (id.includes('@tiptap')) return 'vendor-editor';
            if (id.includes('react-hook-form') || id.includes('zod')) return 'vendor-forms';
            if (id.includes('i18next')) return 'vendor-i18n';
          }
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        configure: proxy => {
          proxy.on('proxyReq', (proxyReq, req) => {
            const targetUrl = new URL(proxyReq.path, 'http://localhost:8080').toString();
            console.log(`[Proxy] ${req.method} ${req.url} -> ${targetUrl}`);
          });
          proxy.on('proxyRes', (proxyRes, req) => {
            console.log(`[Proxy] ${req.method} ${req.url} <- ${proxyRes.statusCode}`);
          });
          proxy.on('error', (err, req) => {
            console.error(`[Proxy] ${req.method} ${req.url} <- ${err}`);
          });
        },
      },
    },
  },
});
