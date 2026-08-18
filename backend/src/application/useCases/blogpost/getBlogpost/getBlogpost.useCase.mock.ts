import { vi, Mocked } from 'vitest';

import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';

import { GetBlogpostUseCaseInterface } from './getBlogpost.useCase.interface';

export const getGetBlogpostUseCaseMock = (): Mocked<GetBlogpostUseCaseInterface> => ({
  execute: vi.fn().mockResolvedValue(blogpostFactory()),
});
