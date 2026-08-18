import { createRoute } from '@hono/zod-openapi';

import {
  UpdateUserUseCaseInterface,
  UpdateUserDataInterface,
} from '@/application/useCases/user/updateUser/updateUser.useCase.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { UserSerializer } from '@/entrypoints/api/serializers/user.serializer';

import { userUpdateSchema } from './schema';

const userUpdateRoute = getHonoApp();

const route = createRoute({
  method: 'patch',
  path: '/{id}',
  request: {
    params: userUpdateSchema.params,
    body: {
      content: {
        'application/json': {
          schema: userUpdateSchema.body,
        },
      },
    },
  },
  tags: ['admin', 'user'],
  operationId: 'AdminUserUpdate',
  summary: 'User - Update user',
  responses: {
    200: jsonSuccessResponse('User updated successfully', userUpdateSchema.response),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
    500: jsonErrorResponse(AppErrorCodes.INTERNAL_SERVER_ERROR),
  },
});

userUpdateRoute.openapi(route, async (c) => {
  const { id } = c.req.valid('param');
  const body = c.req.valid('json');
  const currentUser = c.get('currentUser');

  const updateUserUseCase = mainContainer.get<UpdateUserUseCaseInterface>(TYPES.UpdateUserUseCase);

  const data: UpdateUserDataInterface = {
    firstName: body.firstName,
    lastName: body.lastName,
    phoneNumber: body.phoneNumber,
    role: body.role as RoleType | undefined,
    permissions: body.permissions,
  };

  const updatedUser = await updateUserUseCase.executeUpdateUser({
    currentUser,
    userId: id,
    data,
  });

  return c.json(UserSerializer.serializeLite(updatedUser), HttpStatuses.OK);
});

export { userUpdateRoute };
