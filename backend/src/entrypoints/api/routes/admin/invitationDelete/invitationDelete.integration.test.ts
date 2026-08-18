/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { faker } from '@faker-js/faker';
import { describe, expect, it, beforeEach } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { invitationFactory } from '@/domain/entities/invitation/invitation.factory';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('Invitation Delete API', () => {
  beforeEach(async () => {
    await testDbService.clear();
  });

  it('should delete an existing invitation', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    const invitation = invitationFactory();

    await testDbService.persistUser(adminUser);
    await testDbService.persistInvitation(invitation);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request(`/api/admin/invitation/${invitation.id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(200);

    const deletedInvitation = await testDbService.getInvitation(invitation.id);
    expect(deletedInvitation).toBeNull();
  });

  it('should return 404 if invitation does not exist', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);

    const token = await generateAccessToken({ userId: adminUser.id });
    const nonExistentId = faker.string.uuid();

    const response = await app.request(`/api/admin/invitation/${nonExistentId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(404);
  });

  it('should return 403 Forbidden if user is not admin', async () => {
    const regularUser = userFactory({ role: RoleType.USER });
    const invitation = invitationFactory();

    await testDbService.persistUser(regularUser);
    await testDbService.persistInvitation(invitation);

    const token = await generateAccessToken({ userId: regularUser.id });

    const response = await app.request(`/api/admin/invitation/${invitation.id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(403);

    // Verify invitation was not deleted
    const existingInvitation = await testDbService.getInvitation(invitation.id);
    expect(existingInvitation).not.toBeNull();
  });

  it('should return 401 Unauthorized if no token provided', async () => {
    const invitation = invitationFactory();
    await testDbService.persistInvitation(invitation);

    const response = await app.request(`/api/admin/invitation/${invitation.id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(401);
  });

  it('should return 400 for invalid UUID format', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/invitation/not-a-uuid', {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(400);
  });
});
