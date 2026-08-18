import { createRoute } from '@hono/zod-openapi';

import { RefreshUseCaseInterface } from '@/application/useCases/auth/refresh/refresh.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';

import { authRefreshSchema } from './schema';

const authRefreshRoute = getHonoApp();

const route = createRoute({
  method: 'post',
  path: '/refresh',
  request: {
    body: {
      content: {
        'application/json': {
          schema: authRefreshSchema.body,
        },
      },
    },
  },
  tags: ['public', 'auth'],
  operationId: 'PublicAuthRefresh',
  summary: 'Auth - Refresh token',
  responses: {
    200: jsonSuccessResponse('Refresh successfully', authRefreshSchema.response),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
  },
});

authRefreshRoute.openapi(route, async (c) => {
  const { accessToken: oldAccessToken, refreshToken: oldRefreshToken } = c.req.valid('json');

  const refreshUseCase = mainContainer.get<RefreshUseCaseInterface>(TYPES.RefreshUseCase);
  const { accessToken, refreshToken } = await refreshUseCase.executeRefresh(oldAccessToken, oldRefreshToken);

  return c.json({ accessToken, refreshToken }, HttpStatuses.OK);
});

export { authRefreshRoute };
