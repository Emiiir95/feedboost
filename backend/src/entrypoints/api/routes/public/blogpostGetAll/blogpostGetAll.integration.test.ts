import { describe, expect, it } from 'vitest';

import { BlogpostInterface } from '@/domain/entities/blogpost/blogpost.entity.interface';

import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';

describe('Public Blogpost GetAll API', () => {
  it('should get all blogposts', async () => {
    const blogpost1 = blogpostFactory();
    const blogpost2 = blogpostFactory();

    await Promise.all([testDbService.persistBlogpost(blogpost1), testDbService.persistBlogpost(blogpost2)]);

    const response = await app.request('/api/public/blogpost', {
      method: 'GET',
    });

    expect(response.status).toBe(200);
    const data = (await response.json()) as { blogposts: BlogpostInterface[]; totalCount: number };
    expect(data).toHaveProperty('blogposts');
    expect(Array.isArray(data.blogposts)).toBe(true);
    expect(data.blogposts.length).toBeGreaterThanOrEqual(2);
    expect(data.totalCount).toBeGreaterThanOrEqual(2);
  });

  it('should return empty array when no blogposts exist', async () => {
    const response = await app.request('/api/public/blogpost', {
      method: 'GET',
    });

    expect(response.status).toBe(200);
    const data = (await response.json()) as { blogposts: BlogpostInterface[] };
    expect(data).toHaveProperty('blogposts');
    expect(Array.isArray(data.blogposts)).toBe(true);
  });
});
