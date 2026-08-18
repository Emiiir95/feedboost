import { createRoute } from '@hono/zod-openapi';

import { LoginUseCaseInterface } from '@/application/useCases/auth/login/login.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';

import { authLoginSchema } from './schema';

const authLoginRoute = getHonoApp();

const route = createRoute({
  method: 'post',
  path: '/login',
  request: {
    body: {
      content: {
        'application/json': {
          schema: authLoginSchema.body,
        },
      },
    },
  },
  tags: ['public', 'auth'],
  operationId: 'PublicAuthLogin',
  summary: 'Auth - Login',
  responses: {
    200: jsonSuccessResponse('Login successfully', authLoginSchema.response),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
  },
});

authLoginRoute.openapi(route, async (c) => {
  const { email, password } = c.req.valid('json');

  const loginUseCase = mainContainer.get<LoginUseCaseInterface>(TYPES.LoginUseCase);
  const { accessToken, refreshToken } = await loginUseCase.executeLogin(email, password);

  return c.json({ accessToken, refreshToken }, HttpStatuses.OK);
});

export { authLoginRoute };
