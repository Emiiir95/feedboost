import { createRoute } from '@hono/zod-openapi';

import { RemoveAdminRightsUseCaseInterface } from '@/application/useCases/user/removeAdminRights/removeAdminRights.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import {
  jsonSuccessResponse,
  jsonErrorResponse,
  AppSuccessCodes,
  AppErrorCodes,
} from '@/entrypoints/api/helpers/hono.helper';
import { successResponse } from '@/entrypoints/api/helpers/response.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';

import { userRemoveAdminSchema } from './schema';

const userRemoveAdminRoute = getHonoApp();

const route = createRoute({
  method: 'patch',
  path: '/{id}/remove-admin',
  request: {
    params: userRemoveAdminSchema.params,
  },
  tags: ['admin', 'user'],
  operationId: 'AdminUserRemoveAdmin',
  summary: 'User - Remove admin rights',
  responses: {
    200: jsonSuccessResponse(AppSuccessCodes.ADMIN_RIGHTS_REMOVED, userRemoveAdminSchema.response),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
    500: jsonErrorResponse(AppErrorCodes.INTERNAL_SERVER_ERROR),
  },
});

userRemoveAdminRoute.openapi(route, async (c) => {
  const { id } = c.req.valid('param');
  const currentUser = c.get('currentUser');

  const removeAdminRightsUseCase = mainContainer.get<RemoveAdminRightsUseCaseInterface>(TYPES.RemoveAdminRightsUseCase);

  await removeAdminRightsUseCase.executeRemoveAdminRights({
    currentUser,
    userId: id,
  });

  return c.json(successResponse(c, AppSuccessCodes.ADMIN_RIGHTS_REMOVED), HttpStatuses.OK);
});

export { userRemoveAdminRoute };
