/**
 * PM2 Ecosystem Configuration
 *
 * Single ecosystem file containing every process the container runs, so PM2 manages them all
 * together. Use with: pm2 start pm2Config/ecosystem.config.js
 *
 * - backend-app: Hono API on port 8085
 * - backend-queue-consumer: pg-boss queue worker
 * - webapp: Next.js standalone server on port 8086 (SSR)
 *
 * Apps run `node` directly (not `pnpm start:*`) so the pnpm launcher does not leave idle
 * processes resident. Next.js runs in standalone mode (bundled deps, HOSTNAME=0.0.0.0 required).
 */
module.exports = {
  apps: [
    // Backend API
    {
      name: "backend-app",
      script: "node",
      args: "dist/entrypoints/api/index.js",
      cwd: "/app/backend",
      env: {
        "PORT": "8085",
        "NODE_ENV": "production"
      },
      // PM2 restarts a bloated process before the cgroup OOM-kills the whole container.
      max_memory_restart: "900M",
      out_file: "/var/log/backend-app.debug.log",
      error_file: "/var/log/backend-app.error.log",
      merge_logs: true,
      log_type: "json",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      autorestart: true,
      restart_delay: 1000,
      max_restarts: 10,
      watch: false,
      ignore_watch: ["node_modules", "logs", ".git"],
      kill_timeout: 3000,
    },
    // Backend Queue Consumer
    {
      name: "backend-queue-consumer",
      script: "node",
      args: "dist/entrypoints/queueConsumer/index.js",
      cwd: "/app/backend",
      env: {
        "NODE_ENV": "production"
      },
      max_memory_restart: "500M",
      out_file: "/var/log/queue-consumer-app.debug.log",
      error_file: "/var/log/queue-consumer-app.error.log",
      merge_logs: true,
      log_type: "json",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      autorestart: true,
      restart_delay: 1000,
      max_restarts: 10,
      watch: false,
      ignore_watch: ["node_modules", "logs", ".git"],
      kill_timeout: 3000,
    },
    // Webapp (Next.js standalone) - SSR frontend
    {
      name: "webapp",
      script: "node",
      args: "webapp/server.js",
      cwd: "/app",
      env: {
        "PORT": "8086",
        "NODE_ENV": "production",
        "HOSTNAME": "0.0.0.0"
      },
      max_memory_restart: "500M",
      out_file: "/var/log/webapp.debug.log",
      error_file: "/var/log/webapp.error.log",
      merge_logs: true,
      log_type: "json",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      autorestart: true,
      restart_delay: 1000,
      max_restarts: 10,
      watch: false,
      ignore_watch: ["node_modules", "logs", ".git"],
      kill_timeout: 3000,
    }
  ]
};
