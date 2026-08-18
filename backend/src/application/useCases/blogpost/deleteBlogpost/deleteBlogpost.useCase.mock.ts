import { vi, Mocked } from 'vitest';

import { DeleteBlogpostUseCaseInterface } from './deleteBlogpost.useCase.interface';

export const getDeleteBlogpostUseCaseMock = (): Mocked<DeleteBlogpostUseCaseInterface> => ({
  executeDeleteBlogpost: vi.fn().mockResolvedValue(undefined),
});
