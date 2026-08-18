import { createRoute } from '@hono/zod-openapi';

import { UpsertEditorialUseCaseInterface } from '@/application/useCases/editorial/upsertEditorial/upsertEditorial.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import {
  jsonBody,
  jsonSuccessResponse,
  jsonErrorResponse,
  AppSuccessCodes,
  AppErrorCodes,
} from '@/entrypoints/api/helpers/hono.helper';
import { successResponse } from '@/entrypoints/api/helpers/response.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { defaultSuccessResponseSchema } from '@/entrypoints/api/schemas/common.schema';

import { editorialUpsertSchema } from './schema';

const editorialUpsertAdminRoute = getHonoApp();

// UPDATE editorial
const upsertEditorialRoute = createRoute({
  method: 'put',
  path: '/',
  request: {
    body: jsonBody(editorialUpsertSchema.body),
  },
  tags: ['admin', 'editorial'],
  operationId: 'AdminEditorialUpsert',
  summary: 'Editorial - Upsert editorial',
  responses: {
    200: jsonSuccessResponse(AppSuccessCodes.ENTITY_UPDATED, defaultSuccessResponseSchema),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
    500: jsonErrorResponse(AppErrorCodes.INTERNAL_SERVER_ERROR),
  },
});

// Handlers

// UPDATE editorial
editorialUpsertAdminRoute.openapi(upsertEditorialRoute, async (c) => {
  const { keys, mode, lang, page } = c.req.valid('json');
  const upsertEditorialUseCase = mainContainer.get<UpsertEditorialUseCaseInterface>(TYPES.UpsertEditorialUseCase);

  await upsertEditorialUseCase.execute({ page, lang, keys, mode });

  return c.json(successResponse(c, AppSuccessCodes.ENTITY_UPDATED), HttpStatuses.OK);
});

export { editorialUpsertAdminRoute };
