import { createRoute } from '@hono/zod-openapi';

import { GetAllUsersUseCaseInterface } from '@/application/useCases/user/getAllUsers/getAllUsers.useCase.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { UserSerializer } from '@/entrypoints/api/serializers/user.serializer';

import { userGetAllSchema } from './schema';

const userGetAllRoute = getHonoApp();

const route = createRoute({
  method: 'get',
  path: '/all',
  tags: ['admin', 'user'],
  operationId: 'AdminUserGetAll',
  summary: 'User - Get all users',
  request: {
    query: userGetAllSchema.query,
  },
  responses: {
    200: jsonSuccessResponse('Get all users successfully', userGetAllSchema.response),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
    500: jsonErrorResponse(AppErrorCodes.INTERNAL_SERVER_ERROR),
  },
});

userGetAllRoute.openapi(route, async (c) => {
  const currentUser = c.get('currentUser');
  const { role, limit, offset, sortBy, sortOrder, search } = c.req.valid('query');

  const getAllUsersUseCase = mainContainer.get<GetAllUsersUseCaseInterface>(TYPES.GetAllUsersUseCase);

  const result = await getAllUsersUseCase.executeGetAllUsers({
    currentUser,
    role: role as RoleType[] | undefined,
    limit,
    offset,
    sortBy,
    sortOrder,
    search,
  });

  return c.json(
    {
      users: result.users.map((user) => UserSerializer.serializeLite(user)),
      totalCount: result.totalCount,
    },
    HttpStatuses.OK,
  );
});

export { userGetAllRoute };
