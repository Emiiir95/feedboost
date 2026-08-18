import { describe, expect, it } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('Blogpost Create Admin API', () => {
  it('should create a new blogpost', async () => {
    // Create admin user
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);
    const token = await generateAccessToken({ userId: adminUser.id });

    // Test data
    const newBlogpost = blogpostFactory({
      lang: 'fr',
      imageUrl: 'https://example.com/image.jpg',
      videoUrl: null,
    });

    // Create blogpost
    const createResponse = await app.request('/api/editor/blogpost', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newBlogpost),
    });

    expect(createResponse.status).toBe(201);
    const createData = (await createResponse.json()) as { context: { id: string } };

    // fetch from db
    const blogpost = await testDbService.getBlogpost(createData.context.id);
    expect(blogpost).toBeDefined();
    expect(blogpost?.title).toBe(newBlogpost.title);
    expect(blogpost?.extract).toBe(newBlogpost.extract);
    expect(blogpost?.content).toBe(newBlogpost.content);
  });
});
