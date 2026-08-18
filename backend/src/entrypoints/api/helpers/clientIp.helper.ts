import { getConnInfo } from '@hono/node-server/conninfo';
import { Context } from 'hono';

/**
 * Extract client IP address from request headers, with a socket-level fallback.
 *
 * Priority:
 *  1. Proxy headers (x-forwarded-for, x-real-ip, cf-connecting-ip) → real client IP
 *     when the backend sits behind a reverse-proxy / load-balancer.
 *  2. Socket connection IP (getConnInfo) → covers the no-proxy case: local dev
 *     (127.0.0.1 / ::1) and a prod safety net if the proxy injects no header.
 *     Without it, a rate limiter fails loud (429) on the first request for lack of an identifier.
 *
 * @param c - Hono context
 * @returns Client IP address or null if not available
 */
export const getClientIp = (c: Context): string | null => {
  try {
    // Check X-Forwarded-For (most common with proxies/load balancers)
    // Format: "client, proxy1, proxy2"
    const xForwardedFor = c.req.header('x-forwarded-for');
    if (xForwardedFor) {
      const ips = xForwardedFor.split(',').map((ip) => ip.trim());
      // Return the first IP (original client)
      if (ips[0]) {
        return ips[0];
      }
    }

    // Check X-Real-IP (nginx)
    const xRealIp = c.req.header('x-real-ip');
    if (xRealIp) {
      return xRealIp;
    }

    // Check CF-Connecting-IP (Cloudflare)
    const cfConnectingIp = c.req.header('cf-connecting-ip');
    if (cfConnectingIp) {
      return cfConnectingIp;
    }

    // Fallback: connection socket IP (no proxy in front of the backend).
    // getConnInfo throws if the context exposes no Node socket (e.g. app.request()
    // in tests) → we then fall back to null via the catch.
    const socketAddress = getConnInfo(c).remote.address;
    if (socketAddress) {
      return socketAddress;
    }

    // No IP found
    return null;
  } catch {
    return null;
  }
};
