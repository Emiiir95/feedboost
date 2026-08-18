import { vi, Mocked } from 'vitest';

import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';

import { UpdateBlogpostUseCaseInterface } from './updateBlogpost.useCase.interface';

export const getUpdateBlogpostUseCaseMock = (): Mocked<UpdateBlogpostUseCaseInterface> => ({
  executeUpdateBlogpost: vi.fn().mockResolvedValue(blogpostFactory()),
});
