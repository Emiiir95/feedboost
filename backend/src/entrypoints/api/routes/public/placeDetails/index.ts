import { createRoute } from '@hono/zod-openapi';

import { GetPlaceDetailsUseCaseInterface } from '@/application/useCases/place/getPlaceDetails/getPlaceDetails.useCase.interface';

import { AppError } from '@/application/errors/app.error';
import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessGetResponse } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';

import { schema } from './schema';

const placeDetailsRoute = getHonoApp();

const route = createRoute({
  method: 'get',
  path: '/details/{placeId}',
  tags: ['public', 'place'],
  operationId: 'publicPlaceDetails',
  summary: 'Place - Get details',
  request: {
    params: schema.params,
    query: schema.query,
  },
  responses: {
    200: jsonSuccessGetResponse(schema.response),
  },
});

placeDetailsRoute.openapi(route, async (c) => {
  const { placeId } = c.req.valid('param');
  const { language } = c.req.valid('query');
  const useCase = mainContainer.get<GetPlaceDetailsUseCaseInterface>(TYPES.GetPlaceDetailsUseCase);
  const result = await useCase.execute({ placeId, language });
  return c.json(result, HttpStatuses.OK);
});

// Error handling
placeDetailsRoute.onError((error) => {
  if (!(error instanceof AppError)) {
    throw error;
  }

  switch (error.code) {
    default:
      throw error;
  }
});

export { placeDetailsRoute };
