import { createRoute } from '@hono/zod-openapi';

import { DeleteMediaUseCaseInterface } from '@/application/useCases/media/deleteMedia/deleteMedia.useCase.interface';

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
import { defaultSuccessResponseSchema } from '@/entrypoints/api/schemas/common.schema';

import { mediaDeleteSchema } from './schema';

const mediaDeleteRoute = getHonoApp();

const route = createRoute({
  method: 'delete',
  path: '/{id}',
  tags: ['admin', 'media'],
  operationId: 'AdminMediaDelete',
  summary: 'Media - Delete media',
  request: {
    params: mediaDeleteSchema.params,
  },
  responses: {
    200: jsonSuccessResponse(AppSuccessCodes.MEDIA_DELETED, defaultSuccessResponseSchema),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
  },
});

mediaDeleteRoute.openapi(route, async (c) => {
  const id = c.req.param('id');

  const deleteMediaUseCase = mainContainer.get<DeleteMediaUseCaseInterface>(TYPES.DeleteMediaUseCase);
  await deleteMediaUseCase.executeDeleteMedia(id);

  return c.json(successResponse(c, AppSuccessCodes.MEDIA_DELETED), HttpStatuses.OK);
});

export { mediaDeleteRoute };
