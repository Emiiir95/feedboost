import { describe, beforeEach, vi, expect, it } from 'vitest';

import { AppError } from '@/application/errors/app.error';
import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';

import { getBlogpostRepositoryMock } from '@/adapters/repositories/blogpostRepository/blogpost.repository.mock';

import { GetBlogpostUseCase } from './getBlogpost.useCase';

describe('GetBlogpostUseCase', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return blogpost for valid id', async () => {
    // Arrange
    const blogpostId = '123';
    const mockBlogpost = blogpostFactory({
      id: blogpostId,
      title: 'Test Blogpost',
      extract: 'Test Extract',
    });

    const blogpostRepositoryMock = getBlogpostRepositoryMock({
      findByIdOrSlug: mockBlogpost,
    });

    const getBlogpostUseCase = new GetBlogpostUseCase(blogpostRepositoryMock);

    // Act
    const result = await getBlogpostUseCase.execute(blogpostId);

    // Assert
    expect(result).toEqual(mockBlogpost);
    expect(blogpostRepositoryMock.findByIdOrSlug).toHaveBeenCalledWith(blogpostId);
  });

  it('should throw AppError if blogpost not found', async () => {
    // Arrange
    const blogpostId = 'nonexistent';
    const blogpostRepositoryMock = getBlogpostRepositoryMock({ findByIdOrSlug: undefined });
    const getBlogpostUseCase = new GetBlogpostUseCase(blogpostRepositoryMock);

    // Act & Assert
    await expect(getBlogpostUseCase.execute(blogpostId)).rejects.toThrow(AppError);
    expect(blogpostRepositoryMock.findByIdOrSlug).toHaveBeenCalledWith(blogpostId);
  });
});
