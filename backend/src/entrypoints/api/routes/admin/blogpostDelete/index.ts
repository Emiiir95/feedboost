import { createRoute } from '@hono/zod-openapi';

import { DeleteBlogpostUseCaseInterface } from '@/application/useCases/blogpost/deleteBlogpost/deleteBlogpost.useCase.interface';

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

import { blogpostDeleteSchema } from './schema';

const blogpostDeleteRoute = getHonoApp();

// DELETE blogpost
const deleteBlogpostRouteDefinition = createRoute({
  method: 'delete',
  path: '/{id}',
  request: {
    params: blogpostDeleteSchema.params,
  },
  tags: ['admin', 'blogpost'],
  operationId: 'AdminBlogpostDelete',
  summary: 'Blogpost - Delete blogpost',
  responses: {
    200: jsonSuccessResponse(AppSuccessCodes.BLOGPOST_DELETED, blogpostDeleteSchema.response),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
  },
});

// Handler
blogpostDeleteRoute.openapi(deleteBlogpostRouteDefinition, async (c) => {
  const { id } = c.req.valid('param');
  const deleteBlogpostUseCase = mainContainer.get<DeleteBlogpostUseCaseInterface>(TYPES.DeleteBlogpostUseCase);

  await deleteBlogpostUseCase.executeDeleteBlogpost({
    blogpostId: id,
  });

  return c.json(successResponse(c, AppSuccessCodes.BLOGPOST_DELETED), HttpStatuses.OK);
});

export { blogpostDeleteRoute };
