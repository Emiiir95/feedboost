# Note: BuildKit syntax disabled for Cloud Build compatibility
# Enable locally with: DOCKER_BUILDKIT=1 docker build
# syntax=docker/dockerfile:1.4

# =====================================================
# Stage 0: Base image with pnpm + system deps (cached layer)
# =====================================================
FROM node:24-slim AS base

# Install system dependencies in base for better caching
# These rarely change and can be cached across builds
RUN apt-get update && apt-get install -y \
    # Cloud SQL & Security
    ca-certificates \
    gnupg \
    # Web Server
    nginx \
    bash \
    gettext-base \
    curl \
    # start.sh uses `nc -z` to wait for app ports before starting nginx
    netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

# Cloud Run rootfs is tmpfs (RAM): redirect nginx's default log files to the container stdio
# so logs stream to Cloud Logging instead of accumulating in RAM.
RUN mkdir -p /var/log/nginx && ln -sf /dev/stdout /var/log/nginx/access.log && ln -sf /dev/stderr /var/log/nginx/error.log

# Install pnpm and pm2 globally (cached with system deps)
# Pin pnpm to v10 to match CI (pnpm/action-setup version: 10) and the committed lockfile format.
# pnpm@latest (v11+) ignores package.json "pnpm.overrides" and rejects the lockfile.
RUN npm install -g pnpm@10 pm2

# =====================================================
# Stage 1: Dependencies Installation
# =====================================================
FROM base AS deps

WORKDIR /app

# Copy only dependency files for better caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json ./backend/
COPY back-office/package.json ./back-office/
COPY webapp/package.json ./webapp/
COPY packages/sdk/package.json ./packages/sdk/

# Install all dependencies
RUN pnpm install --frozen-lockfile

# =====================================================
# Stage 2: Builder
# =====================================================
FROM base AS builder

WORKDIR /app

# Copy entire workspace from deps stage (includes node_modules with correct symlinks)
COPY --from=deps /app ./

# Override with actual source code (deps stage only had package.json files)
COPY ./ ./

# Generate SDK using CI scripts with dummy env vars from .env.dist
# (Created and removed in same layer for security)
RUN cp .env.dist .env && \
    pnpm run generate-sdk && \
    rm .env

# Build applications
RUN pnpm build:all

# =====================================================
# Stage 3: Production Runtime
# =====================================================
FROM base AS production

WORKDIR /app

# Cap glibc malloc arenas: sharp/libvips otherwise fragment multi-arena RSS that never returns to the OS.
ENV MALLOC_ARENA_MAX=2

# Copy workspace configuration
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy workspace package.json files for production install
COPY backend/package.json ./backend/
COPY back-office/package.json ./back-office/
COPY webapp/package.json ./webapp/
COPY packages/sdk/package.json ./packages/sdk/

# Install only production dependencies
RUN CI=true pnpm install --prod --frozen-lockfile

# Copy built artifacts from builder stage
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/back-office/dist ./back-office/dist
COPY --from=builder /app/packages/sdk/dist ./packages/sdk/dist

# Copy Next.js webapp standalone output (built by `pnpm build:all` with output: 'standalone').
# Standalone is self-contained: it bundles its own node_modules plus the monorepo layout, and
# emits the server entry at webapp/server.js which pm2 runs from /app (see pm2Config).
# The standalone folder maps to the /app root; static assets and public/ are copied alongside it.
COPY --from=builder /app/webapp/.next/standalone ./
COPY --from=builder /app/webapp/.next/static ./webapp/.next/static
COPY --from=builder /app/webapp/public ./webapp/public

# Copy PM2 configurations
COPY pm2Config ./pm2Config

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Copy startup script
COPY start.sh ./start.sh
RUN chmod +x ./start.sh

# Create directories for Cloud SQL
RUN mkdir -p /cloudsql

# Expose port
EXPOSE 8080

# Start services
CMD ["bash", "./start.sh"]
