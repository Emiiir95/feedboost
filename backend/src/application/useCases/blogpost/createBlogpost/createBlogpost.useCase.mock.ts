import { vi, Mocked } from 'vitest';

import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';

import { CreateBlogpostUseCaseInterface } from './createBlogpost.useCase.interface';

export const getCreateBlogpostUseCaseMock = (): Mocked<CreateBlogpostUseCaseInterface> => ({
  executeCreateBlogpost: vi.fn().mockResolvedValue(blogpostFactory()),
});
