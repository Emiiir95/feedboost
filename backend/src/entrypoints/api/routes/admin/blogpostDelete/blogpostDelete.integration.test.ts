/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, expect, it } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';
import { userFactory } from '@/domain/entities/user/user.factory';
import { AppSuccessCodes } from '@/entrypoints/api/helpers/hono.helper';

describe('Blogpost Delete Admin API', () => {
  it('should delete an existing blogpost', async () => {
    // Create admin user
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);
    const token = await generateAccessToken({ userId: adminUser.id });

    // Create a blogpost first
    const existingBlogpost = blogpostFactory();
    await testDbService.persistBlogpost(existingBlogpost);

    // Delete blogpost
    const deleteResponse = await app.request(`/api/editor/blogpost/${existingBlogpost.id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    expect(deleteResponse.status).toBe(200);
    const deleteData = await deleteResponse.json();
    expect(deleteData.code).toBe(AppSuccessCodes.BLOGPOST_DELETED);
  });

  it('should return 404 for non-existent blogpost', async () => {
    // Create admin user
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);
    const token = await generateAccessToken({ userId: adminUser.id });

    const nonExistentId = '123e4567-e89b-12d3-a456-426614174000';

    // Attempt to delete non-existent blogpost
    const deleteResponse = await app.request(`/api/editor/blogpost/${nonExistentId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    expect(deleteResponse.status).toBe(404);
  });
});
