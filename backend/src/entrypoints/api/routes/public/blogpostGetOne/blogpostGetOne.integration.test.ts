/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, expect, it } from 'vitest';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { BlogpostInterface } from '@/domain/entities/blogpost/blogpost.entity.interface';

import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';

describe('Public Blogpost GetOne API', () => {
  it('should get a specific blogpost by id', async () => {
    // Create blogpost in DB
    const blogpost = blogpostFactory();
    await testDbService.persistBlogpost(blogpost);

    const response = await app.request(`/api/public/blogpost/${blogpost.id}`, {
      method: 'GET',
    });

    expect(response.status).toBe(200);
    const data = (await response.json()) as { blogpost: BlogpostInterface };
    expect(data).toHaveProperty('blogpost');
    expect(data.blogpost.id).toBe(blogpost.id);
  });

  it('should get a specific blogpost by slug', async () => {
    // Create blogpost in DB
    const blogpost = blogpostFactory();
    await testDbService.persistBlogpost(blogpost);

    const response = await app.request(`/api/public/blogpost/${blogpost.slug}`, {
      method: 'GET',
    });

    expect(response.status).toBe(200);
    const data = (await response.json()) as { blogpost: BlogpostInterface };
    expect(data).toHaveProperty('blogpost');
    expect(data.blogpost.slug).toBe(blogpost.slug);
  });

  it('should return 404 for non-existent blogpost', async () => {
    const nonExistentId = '12345678-1234-1234-1234-123456789012';

    const response = await app.request(`/api/public/blogpost/${nonExistentId}`, {
      method: 'GET',
    });

    expect(response.status).toBe(404);
    const body = await response.json();
    expect(body.code).toBe(AppErrorCodes.NOT_FOUND_BLOGPOST);
  });
});
