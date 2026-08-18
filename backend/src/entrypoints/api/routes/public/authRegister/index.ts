import { createRoute } from '@hono/zod-openapi';

import { RegisterUseCaseInterface } from '@/application/useCases/auth/register/register.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';

import { authRegisterSchema } from './schema';

const authRegisterRoute = getHonoApp();

const route = createRoute({
  method: 'post',
  path: '/register',
  request: {
    body: {
      content: {
        'application/json': {
          schema: authRegisterSchema.body,
        },
      },
    },
  },
  tags: ['shared', 'public', 'auth'],
  operationId: 'sharedPublicAuthRegister',
  summary: 'Auth - Register',
  responses: {
    200: jsonSuccessResponse('Login successfully', authRegisterSchema.response),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
  },
});

authRegisterRoute.openapi(route, async (c) => {
  const {
    email,
    password,
    firstName,
    lastName,
    phoneNumber,
    billingAddress,
    billingCity,
    billingPostalCode,
    billingCountry,
  } = c.req.valid('json');

  const registerUseCase = mainContainer.get<RegisterUseCaseInterface>(TYPES.RegisterUseCase);
  await registerUseCase.executeRegister({
    email,
    password,
    firstName,
    lastName,
    phoneNumber: phoneNumber || null,
    billingAddress: billingAddress || null,
    billingCity: billingCity || null,
    billingPostalCode: billingPostalCode || null,
    billingCountry: billingCountry || null,
  });

  return c.json({ code: 'USER_CREATED', message: 'User created successfully' }, HttpStatuses.OK);
});

export { authRegisterRoute };
