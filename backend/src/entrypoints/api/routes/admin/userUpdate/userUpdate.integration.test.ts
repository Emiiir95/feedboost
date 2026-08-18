/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { describe, expect, it } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('User Update Admin API', () => {
  it('should update an existing user', async () => {
    const adminUser = userFactory({
      role: RoleType.ADMIN,
      permissions: [],
    });
    await testDbService.persistUser(adminUser);
    const token = await generateAccessToken({ userId: adminUser.id });

    const existingUser = userFactory({
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '1234567890',
    });
    await testDbService.persistUser(existingUser);

    const updateData = {
      firstName: 'Jane',
      lastName: 'Smith',
      phoneNumber: '+33612345678',
    };

    const updateResponse = await app.request(`/api/admin/user/${existingUser.id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    expect(updateResponse.status).toBe(200);

    // Get user from db
    const user = await testDbService.getUser(existingUser.id);
    expect(user).toBeDefined();
    expect(user).toMatchObject({
      firstName: updateData.firstName,
      lastName: updateData.lastName,
      phoneNumber: updateData.phoneNumber,
    });
  });
});
