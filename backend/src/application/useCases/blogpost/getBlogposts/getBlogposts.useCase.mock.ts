import { vi, Mocked } from 'vitest';

import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';

import { GetBlogpostsUseCaseInterface } from './getBlogposts.useCase.interface';

export const getGetBlogpostsUseCaseMock = (): Mocked<GetBlogpostsUseCaseInterface> => ({
  executeGetBlogposts: vi.fn().mockResolvedValue({
    blogposts: [blogpostFactory(), blogpostFactory()],
    totalCount: 2,
  }),
});
