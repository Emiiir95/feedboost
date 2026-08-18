/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { faker } from '@faker-js/faker';
import { describe, expect, it, beforeEach } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { invitationFactory } from '@/domain/entities/invitation/invitation.factory';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('Invitation Create API', () => {
  beforeEach(async () => {
    await testDbService.clear();
  });

  it('should create an invitation for a new email', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);

    const token = await generateAccessToken({ userId: adminUser.id });
    const email = faker.internet.email().toLowerCase();

    const response = await app.request('/api/admin/invitation', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    expect(response.status).toBe(201);

    const invitation = await testDbService.getInvitationByEmail(email);
    expect(invitation).not.toBeNull();
    expect(invitation?.email).toBe(email);
  });

  it('should normalize email to lowercase', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);

    const token = await generateAccessToken({ userId: adminUser.id });
    const email = 'TEST@EXAMPLE.COM';

    const response = await app.request('/api/admin/invitation', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    expect(response.status).toBe(201);

    const invitation = await testDbService.getInvitationByEmail('test@example.com');
    expect(invitation).not.toBeNull();
    expect(invitation?.email).toBe('test@example.com');
  });

  it('should return 409 if invitation already exists for email', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    const existingInvitation = invitationFactory({ email: 'existing@test.com' });

    await testDbService.persistUser(adminUser);
    await testDbService.persistInvitation(existingInvitation);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/invitation', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: 'existing@test.com' }),
    });

    expect(response.status).toBe(409);
  });

  it('should return 409 if user is already admin', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN, email: 'admin@test.com' });
    const anotherAdmin = userFactory({ role: RoleType.ADMIN, email: 'another-admin@test.com' });

    await testDbService.persistUser(adminUser);
    await testDbService.persistUser(anotherAdmin);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/invitation', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: 'another-admin@test.com' }),
    });

    expect(response.status).toBe(409);
  });

  it('should allow invitation for existing non-admin user', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    const regularUser = userFactory({ role: RoleType.USER, email: 'regular@test.com' });

    await testDbService.persistUser(adminUser);
    await testDbService.persistUser(regularUser);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/invitation', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: 'regular@test.com' }),
    });

    expect(response.status).toBe(201);

    const invitation = await testDbService.getInvitationByEmail('regular@test.com');
    expect(invitation).not.toBeNull();
  });

  it('should return 403 Forbidden if user is not admin', async () => {
    const regularUser = userFactory({ role: RoleType.USER });
    await testDbService.persistUser(regularUser);

    const token = await generateAccessToken({ userId: regularUser.id });

    const response = await app.request('/api/admin/invitation', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: faker.internet.email() }),
    });

    expect(response.status).toBe(403);
  });

  it('should return 401 Unauthorized if no token provided', async () => {
    const response = await app.request('/api/admin/invitation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: faker.internet.email() }),
    });

    expect(response.status).toBe(401);
  });

  it('should return 400 for invalid email format', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/invitation', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: 'not-an-email' }),
    });

    expect(response.status).toBe(400);
  });
});
