import { describe, beforeEach, vi, expect, it } from 'vitest';

import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';

import { getBlogpostRepositoryMock } from '@/adapters/repositories/blogpostRepository/blogpost.repository.mock';

import { GetBlogpostsUseCase } from './getBlogposts.useCase';

describe('GetBlogpostsUseCase', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return all blogposts', async () => {
    // Arrange

    const mockBlogposts = [
      blogpostFactory({
        id: '1',
        title: 'Blogpost 1',
      }),
      blogpostFactory({
        id: '2',
        title: 'Blogpost 2',
      }),
    ];

    const blogpostRepositoryMock = getBlogpostRepositoryMock({
      findAll: mockBlogposts,
      countFindAll: 5,
    });

    const getBlogpostsUseCase = new GetBlogpostsUseCase(blogpostRepositoryMock);

    // Act
    const result = await getBlogpostsUseCase.executeGetBlogposts({});

    // Assert
    expect(result.blogposts).toHaveLength(2);
    expect(result.totalCount).toBe(5);

    expect(blogpostRepositoryMock.findAll).toHaveBeenCalledTimes(1);
    expect(blogpostRepositoryMock.countFindAll).toHaveBeenCalledTimes(1);
  });
});
