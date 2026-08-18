#!/bin/bash
set -e

# Cleanup handler for graceful shutdown
cleanup() {
  echo "Received shutdown signal, stopping services..."
  pm2 stop all 2>/dev/null || true
  nginx -s quit 2>/dev/null || true
  exit 0
}
trap cleanup SIGTERM SIGINT

# Replace environment variables in nginx configuration
envsubst '${PORT} ${BACKEND_HOST} ${ADMIN_HOST} ${WEBAPP_HOST}' < /etc/nginx/nginx.conf > /etc/nginx/nginx.conf.temp
mv /etc/nginx/nginx.conf.temp /etc/nginx/nginx.conf

# Start cron job (runs once and exits)
echo "Starting cron setup..."
pnpm start:be-cron &

# Function to wait for a port to be ready
# Uses global PM2_PID to detect if PM2 crashed during startup
wait_for_port() {
  local port=$1
  local name=$2
  local max_wait=120
  local waited=0

  echo "Waiting for $name on port $port..."
  while ! nc -z 127.0.0.1 $port 2>/dev/null; do
    # Check if PM2 process is still running
    if ! kill -0 $PM2_PID 2>/dev/null; then
      echo "ERROR: PM2 process died unexpectedly"
      exit 1
    fi
    if [ $waited -ge $max_wait ]; then
      echo "ERROR: $name on port $port not ready after ${max_wait}s"
      exit 1
    fi
    sleep 2
    waited=$((waited + 2))
  done
  echo "✓ $name ready on port $port (${waited}s)"
}

# Start PM2 apps in background (not pm2-runtime, so we can wait for ports)
echo "Starting PM2 apps (backend, queue-consumer, webapp)..."
pm2 start pm2Config/ecosystem.config.js --no-daemon &
PM2_PID=$!

# Give PM2 a moment to initialize and verify it's still running
sleep 3
if ! kill -0 $PM2_PID 2>/dev/null; then
  echo "ERROR: PM2 failed to start (PID $PM2_PID not found)"
  pm2 logs --err --lines 50 2>/dev/null || true
  exit 1
fi
echo "✓ PM2 started successfully (PID: $PM2_PID)"

# Wait for all services to be ready before starting Nginx
# This ensures /healthz only returns 200 when apps can actually serve traffic
wait_for_port 8085 "Backend API"
wait_for_port 8086 "Webapp"

echo "All services ready!"

# Print status info
echo "Services started:"
echo "- Nginx on port $PORT"
echo "- Backend on http://${BACKEND_HOST}:${PORT}"
echo "- Webapp on http://${WEBAPP_HOST}:${PORT}"
echo "- Back-office at http://${ADMIN_HOST}:${PORT}"
echo "- Back-office check at http://${ADMIN_HOST}:${PORT}/check"
echo "- Health check at /healthz"

# Start Nginx AFTER all services are ready
# This way, /healthz only returns 200 when all apps are up
echo "Starting Nginx..."
nginx -g "daemon off;"
