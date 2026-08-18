import type { NextConfig } from 'next';
import path from 'path';
import { i18n } from './next-i18next.config.js';

const nextConfig: NextConfig = {
  // Emit a self-contained server bundle for a small, fast-starting production image.
  output: 'standalone',
  // Monorepo: trace files from the repo root so standalone includes workspace deps and emits webapp/server.js.
  outputFileTracingRoot: path.join(__dirname, '../'),
  i18n,
  reactCompiler: true,
  reactStrictMode: true,
  transpilePackages: ['sdk'],
  compress: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
