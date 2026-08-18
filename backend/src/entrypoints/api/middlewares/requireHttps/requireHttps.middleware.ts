import { createMiddleware } from 'hono/factory';

import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';

import { HttpStatuses } from '../../config/httpStatuses';

/**
 * Middleware that blocks non-HTTPS requests in production.
 * Uses X-Forwarded-Proto header (set by reverse proxies like Cloud Run, nginx).
 * Allows all requests in non-production environments for local development.
 */
export const requireHttpsMiddleware = createMiddleware(async (c, next) => {
  const envConfig = mainContainer.get<EnvConfigInterface>(TYPES.EnvConfig);

  if (envConfig.nodeEnv === 'production') {
    const proto = c.req.header('X-Forwarded-Proto') || c.req.header('x-forwarded-proto');
    if (proto !== 'https') {
      return c.json({ error: 'HTTPS required' }, HttpStatuses.FORBIDDEN);
    }
  }

  return next();
});
