/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { describe, expect, it } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('User Remove Admin API', () => {
  it('should remove admin rights from a user', async () => {
    const adminUser = userFactory({
      role: RoleType.ADMIN,
      permissions: [],
    });
    await testDbService.persistUser(adminUser);
    const token = await generateAccessToken({ userId: adminUser.id });

    const targetAdmin = userFactory({ role: RoleType.ADMIN, permissions: [] });
    await testDbService.persistUser(targetAdmin);

    const removeResponse = await app.request(`/api/admin/user/${targetAdmin.id}/remove-admin`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(removeResponse.status).toBe(200);

    // Verify user is no longer admin
    const updatedUser = await testDbService.getUser(targetAdmin.id);
    expect(updatedUser).toBeDefined();
    expect(updatedUser?.role).toBe(RoleType.USER);
  });
});
