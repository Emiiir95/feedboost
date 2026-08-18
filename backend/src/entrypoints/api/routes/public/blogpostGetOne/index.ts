import { createRoute } from '@hono/zod-openapi';

import { GetBlogpostUseCaseInterface } from '@/application/useCases/blogpost/getBlogpost/getBlogpost.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { BlogpostSerializer } from '@/entrypoints/api/serializers/blogpost.serializer';

import { getBlogpostSchema } from './schema';

const blogpostGetOneRoute = getHonoApp();

const getOneBlogpostRoute = createRoute({
  method: 'get',
  path: '/{idOrSlug}',
  request: {
    params: getBlogpostSchema.params,
  },
  tags: ['public', 'blogpost'],
  operationId: 'PublicBlogpostGetOne',
  summary: 'Blogpost - Get One',
  responses: {
    200: jsonSuccessResponse('Blogpost details', getBlogpostSchema.response),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
  },
});

blogpostGetOneRoute.openapi(getOneBlogpostRoute, async (c) => {
  const { idOrSlug } = c.req.valid('param');

  const getBlogpostUseCase = mainContainer.get<GetBlogpostUseCaseInterface>(TYPES.GetBlogpostUseCase);

  const blogpost = await getBlogpostUseCase.execute(idOrSlug);

  return c.json({ blogpost: BlogpostSerializer.serialize(blogpost) }, HttpStatuses.OK);
});

export { blogpostGetOneRoute };
