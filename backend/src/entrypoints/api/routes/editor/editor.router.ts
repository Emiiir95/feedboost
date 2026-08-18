import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { authorizationMiddleware } from '@/entrypoints/api/middlewares/authorization/authorization.middleware';

import { blogpostCreateRoute } from '../admin/blogpostCreate';
import { blogpostDeleteRoute } from '../admin/blogpostDelete';
import { blogpostUpdateRoute } from '../admin/blogpostUpdate';
import { mediaCreateRoute } from '../admin/mediaCreate';
import { mediaDeleteRoute } from '../admin/mediaDelete';
import { mediaGetAllRoute } from '../admin/mediaGetAll';

const editorRouter = getHonoApp();

editorRouter
  .use(authorizationMiddleware({ authorizedRoles: [RoleType.ADMIN, RoleType.EDITOR], optional: false }))

  // Blogpost
  .route('/blogpost', blogpostCreateRoute)
  .route('/blogpost', blogpostUpdateRoute)
  .route('/blogpost', blogpostDeleteRoute)

  // Media
  .route('/media', mediaCreateRoute)
  .route('/media', mediaGetAllRoute)
  .route('/media', mediaDeleteRoute);

export { editorRouter };
