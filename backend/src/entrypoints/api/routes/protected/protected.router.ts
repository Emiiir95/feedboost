import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { authorizationMiddleware } from '@/entrypoints/api/middlewares/authorization/authorization.middleware';

import { userGetOneRoute } from './user/userGetOne';
import { userUpdateProtectedRoute } from './user/userUpdate';

const protectedRouter = getHonoApp();

protectedRouter
  .use(authorizationMiddleware({ optional: false }))
  .route('/user', userGetOneRoute)
  .route('/user', userUpdateProtectedRoute);

export { protectedRouter };
