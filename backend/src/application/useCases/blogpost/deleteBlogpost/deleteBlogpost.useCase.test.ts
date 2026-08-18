import { describe, beforeEach, vi, expect, it } from 'vitest';

import { AppError } from '@/application/errors/app.error';
import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getBlogpostRepositoryMock } from '@/adapters/repositories/blogpostRepository/blogpost.repository.mock';

import { DeleteBlogpostUseCase } from './deleteBlogpost.useCase';
import { DeleteBlogpostUseCaseParamsInterface } from './deleteBlogpost.useCase.interface';

describe('DeleteBlogpostUseCase', () => {
  const loggerServiceMock = getLoggerMock();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should delete a blogpost', async () => {
    // Arrange
    const mockBlogpost = blogpostFactory({
      id: 'blogpost-id',
      title: 'Test Blogpost',
    });

    const blogpostRepositoryMock = getBlogpostRepositoryMock({
      findById: mockBlogpost,
    });

    const deleteBlogpostUseCase = new DeleteBlogpostUseCase(blogpostRepositoryMock, loggerServiceMock);

    // Act
    await deleteBlogpostUseCase.executeDeleteBlogpost({
      blogpostId: mockBlogpost.id,
    });

    // Assert
    expect(blogpostRepositoryMock.findById).toHaveBeenCalledWith(mockBlogpost.id);
    expect(blogpostRepositoryMock.deleteOne).toHaveBeenCalledWith(mockBlogpost.id);
  });

  it('should throw error when blogpost does not exist', async () => {
    // Arrange
    const blogpostRepositoryMock = getBlogpostRepositoryMock({
      findById: undefined,
    });

    const customUseCase = new DeleteBlogpostUseCase(blogpostRepositoryMock, loggerServiceMock);

    const params: DeleteBlogpostUseCaseParamsInterface = {
      blogpostId: 'nonexistent-id',
    };

    // Act & Assert
    await expect(customUseCase.executeDeleteBlogpost(params)).rejects.toThrow(AppError);
    expect(blogpostRepositoryMock.findById).toHaveBeenCalledWith('nonexistent-id');
    expect(blogpostRepositoryMock.deleteOne).not.toHaveBeenCalled();
  });
});
