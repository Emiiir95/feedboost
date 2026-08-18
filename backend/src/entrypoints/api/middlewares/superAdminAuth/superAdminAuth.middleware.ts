import { basicAuth } from 'hono/basic-auth';
import { createMiddleware } from 'hono/factory';

import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';

/**
 * Middleware for super admin HTTP Basic Auth.
 * Shows browser native login popup with realm "Super Admin Area".
 * Credentials are read from environment variables.
 */
export const superAdminAuthMiddleware = createMiddleware(async (c, next) => {
  const envConfig = mainContainer.get<EnvConfigInterface>(TYPES.EnvConfig);
  const auth = basicAuth({
    username: envConfig.superAdminLogin,
    password: envConfig.superAdminPassword,
    realm: 'Super Admin Area',
  });
  return auth(c, next);
});
