import { createRoute } from '@hono/zod-openapi';

import {
  UpdateUserDataInterface,
  UpdateUserUseCaseInterface,
} from '@/application/useCases/user/updateUser/updateUser.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { UserSerializer } from '@/entrypoints/api/serializers/user.serializer';

import { userUpdateProtectedSchema } from './schema';

const userUpdateProtectedRoute = getHonoApp();

const route = createRoute({
  method: 'patch',
  path: '/me',
  request: {
    body: {
      content: {
        'application/json': {
          schema: userUpdateProtectedSchema.body,
        },
      },
    },
  },
  tags: ['protected', 'user'],
  operationId: 'ProtectedUserUpdate',
  summary: 'User - Update current user profile',
  responses: {
    200: jsonSuccessResponse('User updated successfully', userUpdateProtectedSchema.response),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
  },
});

userUpdateProtectedRoute.openapi(route, async (c) => {
  const body = c.req.valid('json');
  const currentUser = c.get('currentUser');

  const updateUserUseCase = mainContainer.get<UpdateUserUseCaseInterface>(TYPES.UpdateUserUseCase);

  const data: UpdateUserDataInterface = {
    firstName: body.firstName,
    lastName: body.lastName,
    phoneNumber: body.phoneNumber,
    newsletter: body.newsletter,
    billingAddress: body.billingAddress,
    billingAddressComplement: body.billingAddressComplement,
    billingCity: body.billingCity,
    billingPostalCode: body.billingPostalCode,
    billingCountry: body.billingCountry,
  };

  const updatedUser = await updateUserUseCase.executeUpdateUser({
    userId: currentUser?.id as string,
    data,
  });

  return c.json(UserSerializer.serializeLite(updatedUser), HttpStatuses.OK);
});

export { userUpdateProtectedRoute };
