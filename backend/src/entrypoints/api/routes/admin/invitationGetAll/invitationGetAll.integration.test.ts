/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { describe, expect, it, beforeEach } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { invitationFactory } from '@/domain/entities/invitation/invitation.factory';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('Invitation Get All API', () => {
  beforeEach(async () => {
    await testDbService.clear();
  });

  it('should return all invitations', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    const invitation1 = invitationFactory({ email: 'invite1@test.com' });
    const invitation2 = invitationFactory({ email: 'invite2@test.com' });

    await testDbService.persistUser(adminUser);
    await testDbService.persistInvitation(invitation1);
    await testDbService.persistInvitation(invitation2);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/invitation', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.invitations).toBeDefined();
    expect(Array.isArray(data.invitations)).toBe(true);
    expect(data.invitations).toHaveLength(2);
  });

  it('should return empty array when no invitations exist', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/invitation', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.invitations).toEqual([]);
  });

  it('should return invitation with correct fields', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    const invitation = invitationFactory({ email: 'test@example.com' });

    await testDbService.persistUser(adminUser);
    await testDbService.persistInvitation(invitation);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/invitation', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.invitations[0]).toMatchObject({
      id: invitation.id,
      email: invitation.email,
    });
    expect(data.invitations[0].createdAt).toBeDefined();
    expect(data.invitations[0].updatedAt).toBeDefined();
  });

  it('should return 403 Forbidden if user is not admin', async () => {
    const regularUser = userFactory({ role: RoleType.USER });
    await testDbService.persistUser(regularUser);

    const token = await generateAccessToken({ userId: regularUser.id });

    const response = await app.request('/api/admin/invitation', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(403);
  });

  it('should return 401 Unauthorized if no token provided', async () => {
    const response = await app.request('/api/admin/invitation', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(401);
  });
});
