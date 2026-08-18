/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, expect, it } from 'vitest';

import { BlogpostInterface, BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getBlogpostRepositoryMock } from '@/adapters/repositories/blogpostRepository/blogpost.repository.mock';

import { CreateBlogpostUseCase } from './createBlogpost.useCase';

describe('CreateBlogpostUseCase', () => {
  const loggerServiceMock = getLoggerMock();

  it('should create an blogpost', async () => {
    const blogpostData: Omit<BlogpostInterface, 'id' | 'createdAt' | 'updatedAt'> = {
      lang: 'en',
      title: 'New Blogpost',
      extract: 'New Extract',
      content: 'New Content',
      slug: 'new-blogpost',
      status: BlogpostStatus.DRAFT,
      imageUrl: 'https://example.com/image.jpg',
      videoUrl: null,
      tags: ['tag1', 'tag2'],
    };

    const blogpostRepositoryMock = getBlogpostRepositoryMock();

    const createBlogpostUseCase = new CreateBlogpostUseCase(blogpostRepositoryMock, loggerServiceMock);

    // Act
    const id = await createBlogpostUseCase.executeCreateBlogpost({
      blogpostData,
    });

    // Assert
    expect(id).toBeDefined();
    expect(blogpostRepositoryMock.create).toHaveBeenCalledWith(expect.objectContaining(blogpostData));
  });
});
