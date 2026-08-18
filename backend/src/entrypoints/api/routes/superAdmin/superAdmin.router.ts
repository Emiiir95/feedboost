import { requireHttpsMiddleware } from '@/entrypoints/api/middlewares/requireHttps/requireHttps.middleware';
import { superAdminAuthMiddleware } from '@/entrypoints/api/middlewares/superAdminAuth/superAdminAuth.middleware';

import { pgbossDashboardRoute } from './pgbossDashboard';
import { queueSpawnRoute } from './queueSpawn';
import { getHonoApp } from '../../loader/getHonoApp';

const superAdminRouter = getHonoApp();

superAdminRouter.use(requireHttpsMiddleware).use(superAdminAuthMiddleware);

superAdminRouter
  // pgboss dashboard
  .route('/pgboss/dashboard', pgbossDashboardRoute)
  .route('/queue/spawn', queueSpawnRoute);

export { superAdminRouter };
