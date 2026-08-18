import { createRoute } from '@hono/zod-openapi';

import { GetUserUseCaseInterface } from '@/application/useCases/user/getUser/getUser.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { UserSerializer } from '@/entrypoints/api/serializers/user.serializer';

import { userGetByIdSchema } from './schema';

const userGetOneRoute = getHonoApp();

const route = createRoute({
  method: 'get',
  path: '/{id}',
  request: {
    params: userGetByIdSchema.params,
  },
  tags: ['admin', 'user'],
  operationId: 'AdminUserGetById',
  summary: 'User - Get one',
  responses: {
    200: jsonSuccessResponse('Get user successfully', userGetByIdSchema.response),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
  },
});

userGetOneRoute.openapi(route, async (c) => {
  const { id } = c.req.valid('param');
  const currentUser = c.get('currentUser');

  const getUserUseCase = mainContainer.get<GetUserUseCaseInterface>(TYPES.GetUserUseCase);
  const user = await getUserUseCase.executeGetUser({ currentUser, userId: id });

  return c.json(UserSerializer.serializeLite(user), HttpStatuses.OK);
});

export { userGetOneRoute };
