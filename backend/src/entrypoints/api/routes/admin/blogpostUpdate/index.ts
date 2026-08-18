import { createRoute } from '@hono/zod-openapi';

import { UpdateBlogpostUseCaseInterface } from '@/application/useCases/blogpost/updateBlogpost/updateBlogpost.useCase.interface';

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

import { blogpostUpdateSchema } from './schema';

const blogpostUpdateRoute = getHonoApp();

// UPDATE blogpost
const updateBlogpostRouteDefinition = createRoute({
  method: 'patch',
  path: '/{id}',
  request: {
    params: blogpostUpdateSchema.params,
    body: {
      content: {
        'application/json': {
          schema: blogpostUpdateSchema.body,
        },
      },
    },
  },
  tags: ['admin', 'blogpost'],
  operationId: 'AdminBlogpostUpdate',
  summary: 'Blogpost - Update blogpost',
  responses: {
    200: jsonSuccessResponse(AppSuccessCodes.BLOGPOST_UPDATED, defaultSuccessResponseSchema),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
  },
});

// Handler
blogpostUpdateRoute.openapi(updateBlogpostRouteDefinition, async (c) => {
  const { id } = c.req.valid('param');
  const data = c.req.valid('json');
  const updateBlogpostUseCase = mainContainer.get<UpdateBlogpostUseCaseInterface>(TYPES.UpdateBlogpostUseCase);

  await updateBlogpostUseCase.executeUpdateBlogpost({
    blogpostId: id,
    blogpostData: data,
  });

  return c.json(successResponse(c, AppSuccessCodes.BLOGPOST_UPDATED), HttpStatuses.OK);
});

export { blogpostUpdateRoute };
