/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { describe, expect, it } from 'vitest';

import { BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('Blogpost Update Admin API', () => {
  it('should update an existing blogpost', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);
    const token = await generateAccessToken({ userId: adminUser.id });

    const existingBlogpost = blogpostFactory();
    await testDbService.persistBlogpost(existingBlogpost);

    const updateData = {
      title: 'Updated Blogpost Title',
      status: BlogpostStatus.ARCHIVED,
    };

    const updateResponse = await app.request(`/api/editor/blogpost/${existingBlogpost.id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    expect(updateResponse.status).toBe(200);

    // get blogpost from db
    const blogpost = await testDbService.getBlogpost(existingBlogpost.id);
    expect(blogpost).toBeDefined();
    expect(blogpost?.title).toBe(updateData.title);
    expect(blogpost?.status).toBe(updateData.status);
  });
});
