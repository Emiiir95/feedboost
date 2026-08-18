import { createRoute } from '@hono/zod-openapi';

import { GetEditorialUseCaseInterface } from '@/application/useCases/editorial/getEditorial/getEditorial.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessGetResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { EditorialSerializer } from '@/entrypoints/api/serializers/editorial.serializer';

import { getEditorialByLangSchema } from './schema';

const editorialGetOneRoute = getHonoApp();

// GET editorial by lang
const getEditorialRoute = createRoute({
  method: 'get',
  path: '/',
  request: {
    query: getEditorialByLangSchema.query,
  },
  tags: ['public', 'editorial'],
  operationId: 'PublicEditorialGetOne',
  summary: 'Editorial - Get one',
  responses: {
    200: jsonSuccessGetResponse(getEditorialByLangSchema.response),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
  },
});

// Handlers
editorialGetOneRoute.openapi(getEditorialRoute, async (c) => {
  const { lang, page } = c.req.valid('query');
  const getEditorialUseCase = mainContainer.get<GetEditorialUseCaseInterface>(TYPES.GetEditorialUseCase);

  const editorial = await getEditorialUseCase.execute({ page, lang });

  return c.json({ editorial: EditorialSerializer.serialize(editorial) }, HttpStatuses.OK);
});

export { editorialGetOneRoute };
