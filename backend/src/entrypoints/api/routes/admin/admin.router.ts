import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { authorizationMiddleware } from '@/entrypoints/api/middlewares/authorization/authorization.middleware';

import { editorialUpsertAdminRoute } from './editorialUpsert';
import { invitationCreateRoute } from './invitationCreate';
import { invitationDeleteRoute } from './invitationDelete';
import { invitationGetAllRoute } from './invitationGetAll';
import { invitationResendRoute } from './invitationResend';
import { userGetAllRoute } from './userGetAll';
import { userGetOneRoute } from './userGetOne';
import { userRemoveAdminRoute } from './userRemoveAdmin';
import { userUpdateRoute } from './userUpdate';

const adminRouter = getHonoApp();

adminRouter
  .use(authorizationMiddleware({ authorizedRoles: [RoleType.ADMIN], optional: false }))
  // User
  .route('/user', userGetAllRoute)
  .route('/user', userGetOneRoute)
  .route('/user', userUpdateRoute)
  .route('/user', userRemoveAdminRoute)

  // Invitation
  .route('/invitation', invitationCreateRoute)
  .route('/invitation', invitationGetAllRoute)
  .route('/invitation', invitationResendRoute)
  .route('/invitation', invitationDeleteRoute)

  // Other
  .route('/editorial', editorialUpsertAdminRoute);

export { adminRouter };
