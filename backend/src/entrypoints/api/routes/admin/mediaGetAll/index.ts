import { createRoute } from '@hono/zod-openapi';

import { GetAllMediaUseCaseInterface } from '@/application/useCases/media/getAllMedia/getAllMedia.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { PictureSerializer } from '@/entrypoints/api/serializers/picture.serializer';

import { getAllMediaSchema } from './schema';

const mediaGetAllRoute = getHonoApp();

const route = createRoute({
  method: 'get',
  path: '/',
  tags: ['admin', 'media'],
  operationId: 'AdminMediaGetAll',
  summary: 'Media - Get all',
  responses: {
    200: jsonSuccessResponse('Media retrieved successfully', getAllMediaSchema.response),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
  },
});

mediaGetAllRoute.openapi(route, async (c) => {
  const getAllMediaUseCase = mainContainer.get<GetAllMediaUseCaseInterface>(TYPES.GetAllMediaUseCase);
  const pictures = await getAllMediaUseCase.executeGetAllMedia();

  return c.json(
    {
      pictures: pictures.map(PictureSerializer.serialize),
    },
    HttpStatuses.OK,
  );
});

export { mediaGetAllRoute };
