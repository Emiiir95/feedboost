import { createRoute } from '@hono/zod-openapi';

import { GetBlogpostsUseCaseInterface } from '@/application/useCases/blogpost/getBlogposts/getBlogposts.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessGetResponse } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { BlogpostSerializer } from '@/entrypoints/api/serializers/blogpost.serializer';

import { getAllBlogpostsSchema } from './schema';

const blogpostGetAllRoute = getHonoApp();

const getAllBlogpostsRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['public', 'blogpost'],
  operationId: 'PublicBlogpostGetAll',
  summary: 'Blogpost - Get all',
  request: {
    query: getAllBlogpostsSchema.query,
  },
  responses: {
    200: jsonSuccessGetResponse(getAllBlogpostsSchema.response),
  },
});

blogpostGetAllRoute.openapi(getAllBlogpostsRoute, async (c) => {
  const getBlogpostsUseCase = mainContainer.get<GetBlogpostsUseCaseInterface>(TYPES.GetBlogpostsUseCase);

  const { status, lang, limit, offset } = c.req.valid('query');
  const { blogposts, totalCount } = await getBlogpostsUseCase.executeGetBlogposts({
    status,
    lang,
    limit,
    offset,
  });

  return c.json(
    {
      blogposts: blogposts.map((blogpost) => BlogpostSerializer.serialize(blogpost)),
      totalCount,
    },
    HttpStatuses.OK,
  );
});

export { blogpostGetAllRoute };
