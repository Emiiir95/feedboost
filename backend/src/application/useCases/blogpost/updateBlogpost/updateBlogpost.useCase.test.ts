/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, beforeEach, vi, expect, it } from 'vitest';

import { BlogpostInterface, BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

import { AppError } from '@/application/errors/app.error';
import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getBlogpostRepositoryMock } from '@/adapters/repositories/blogpostRepository/blogpost.repository.mock';

import { UpdateBlogpostUseCase } from './updateBlogpost.useCase';

describe('UpdateBlogpostUseCase', () => {
  const loggerServiceMock = getLoggerMock();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should update an blogpost', async () => {
    // Arrange
    const blogpostId = 'blogpost-123';

    const existingBlogpost = blogpostFactory({
      id: blogpostId,
      title: 'Original Blogpost',
      status: BlogpostStatus.DRAFT,
      lang: 'FR',
    });

    const updateData: Partial<BlogpostInterface> = {
      title: 'Updated Blogpost',
      status: BlogpostStatus.ACTIVE,
      lang: 'TR',
    };

    const blogpostRepositoryMock = getBlogpostRepositoryMock({
      findById: existingBlogpost,
    });

    const updateBlogpostUseCase = new UpdateBlogpostUseCase(blogpostRepositoryMock, loggerServiceMock);

    // Act
    await updateBlogpostUseCase.executeUpdateBlogpost({
      blogpostId,
      blogpostData: updateData,
    });

    // Assert
    expect(blogpostRepositoryMock.findById).toHaveBeenCalledWith(blogpostId);
    expect(blogpostRepositoryMock.updateOne).toHaveBeenCalledWith(blogpostId, updateData);
    expect(loggerServiceMock.debug).toHaveBeenCalledWith('Blogpost updated', {
      blogpostId,
    });
  });

  it('should throw an error when blogpost does not exist', async () => {
    // Arrange
    const blogpostId = 'nonexistent-id';

    const updateData: Partial<BlogpostInterface> = {
      title: 'Updated Blogpost',
    };

    const blogpostRepositoryMock = getBlogpostRepositoryMock({
      findById: undefined,
    });

    const updateBlogpostUseCase = new UpdateBlogpostUseCase(blogpostRepositoryMock, loggerServiceMock);

    // Act & Assert
    await expect(
      updateBlogpostUseCase.executeUpdateBlogpost({
        blogpostId,
        blogpostData: updateData,
      }),
    ).rejects.toThrow(AppError);
    expect(blogpostRepositoryMock.findById).toHaveBeenCalledWith(blogpostId);
    expect(blogpostRepositoryMock.updateOne).not.toHaveBeenCalled();
  });
});
