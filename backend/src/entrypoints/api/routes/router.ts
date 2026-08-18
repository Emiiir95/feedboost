import { adminRouter } from './admin/admin.router';
import { editorRouter } from './editor/editor.router';
import { protectedRouter } from './protected/protected.router';
import { publicRouter } from './public/public.router';
import { superAdminRouter } from './superAdmin/superAdmin.router';
import { getHonoApp } from '../loader/getHonoApp';

const routes = getHonoApp();

routes
  .route('/admin', adminRouter)
  .route('/editor', editorRouter)
  .route('/protected', protectedRouter)
  .route('/public', publicRouter)
  .route('/super-admin', superAdminRouter);

export { routes };
