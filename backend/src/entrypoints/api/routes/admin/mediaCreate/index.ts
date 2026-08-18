import { createRoute } from '@hono/zod-openapi';

import { CreateMediaUseCaseInterface } from '@/application/useCases/media/createMedia/createMedia.useCase.interface';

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
import { defaultSuccessResponseWithIdSchema } from '@/entrypoints/api/schemas/common.schema';
import { ImageValidationUtil } from '@/entrypoints/api/utils/imageValidation.util';

import { mediaCreateSchema } from './schema';

const mediaCreateRoute = getHonoApp();

const route = createRoute({
  method: 'post',
  path: '/',
  request: {
    body: {
      content: {
        'multipart/form-data': {
          schema: mediaCreateSchema.body,
        },
      },
    },
  },
  tags: ['admin', 'media'],
  operationId: 'AdminMediaCreate',
  summary: 'Media - Create media',
  responses: {
    201: jsonSuccessResponse(AppSuccessCodes.MEDIA_CREATED, defaultSuccessResponseWithIdSchema),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
  },
});

mediaCreateRoute.openapi(route, async (c) => {
  const body = c.req.valid('form');
  const image = body.image;

  // Validate and process image using utility
  const processedImage = await ImageValidationUtil.validateAndProcessImage(image, {
    maxSizeInMB: 10,
    allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/heic', 'image/avif'],
    required: true,
  });

  const createMediaUseCase = mainContainer.get<CreateMediaUseCaseInterface>(TYPES.CreateMediaUseCase);
  const picture = await createMediaUseCase.executeCreateMedia({
    image: processedImage.buffer,
    mimeType: processedImage.mimeType,
    extension: processedImage.extension,
    options: {
      transformImageToWebp: true,
    },
  });

  return c.json(successResponse(c, AppSuccessCodes.MEDIA_CREATED, { id: picture.id }), HttpStatuses.CREATED);
});

export { mediaCreateRoute };
