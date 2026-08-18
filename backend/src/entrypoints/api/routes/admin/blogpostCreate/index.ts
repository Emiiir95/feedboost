import { createRoute } from '@hono/zod-openapi';

import { CreateBlogpostUseCaseInterface } from '@/application/useCases/blogpost/createBlogpost/createBlogpost.useCase.interface';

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

import { blogpostCreateSchema } from './schema';

const blogpostCreateRoute = getHonoApp();

// CREATE blogpost
const createBlogpostRouteDefinition = createRoute({
  method: 'post',
  path: '/',
  request: {
    body: {
      content: {
        'application/json': {
          schema: blogpostCreateSchema.body,
        },
      },
    },
  },
  tags: ['admin', 'blogpost'],
  operationId: 'AdminBlogpostCreate',
  summary: 'Blogpost - Create blogpost',
  responses: {
    201: jsonSuccessResponse(AppSuccessCodes.BLOGPOST_CREATED, defaultSuccessResponseWithIdSchema),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    409: jsonErrorResponse(AppErrorCodes.CONFLICT),
    500: jsonErrorResponse(AppErrorCodes.INTERNAL_SERVER_ERROR),
  },
});

// Handler
blogpostCreateRoute.openapi(createBlogpostRouteDefinition, async (c) => {
  const data = c.req.valid('json');
  const createBlogpostUseCase = mainContainer.get<CreateBlogpostUseCaseInterface>(TYPES.CreateBlogpostUseCase);

  const blogpostId = await createBlogpostUseCase.executeCreateBlogpost({
    blogpostData: data,
  });

  return c.json(successResponse(c, AppSuccessCodes.BLOGPOST_CREATED, { id: blogpostId }), HttpStatuses.CREATED);
});

export { blogpostCreateRoute };
