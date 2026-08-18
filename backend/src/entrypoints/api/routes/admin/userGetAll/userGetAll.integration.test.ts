/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { describe, expect, it, beforeEach } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('User Get All API', () => {
  beforeEach(async () => {
    await testDbService.clear();
  });

  it('should return all users with totalCount', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    const regularUser = userFactory({ role: RoleType.USER });

    await Promise.all([testDbService.persistUser(adminUser), testDbService.persistUser(regularUser)]);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/user/all', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.users).toBeDefined();
    expect(Array.isArray(data.users)).toBe(true);
    expect(data.users).toHaveLength(2);
    expect(data.totalCount).toBe(2);
  });

  it('should filter by role=ADMIN', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    const regularUser = userFactory({ role: RoleType.USER });

    await Promise.all([testDbService.persistUser(adminUser), testDbService.persistUser(regularUser)]);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/user/all?role=ADMIN', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.users).toHaveLength(1);
    expect(data.users[0].role).toBe('ADMIN');
    expect(data.totalCount).toBe(1);
  });

  it('should filter by role=USER', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    const regularUser = userFactory({ role: RoleType.USER });

    await Promise.all([testDbService.persistUser(adminUser), testDbService.persistUser(regularUser)]);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/user/all?role=USER', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.users).toHaveLength(1);
    expect(data.users[0].role).toBe('USER');
    expect(data.totalCount).toBe(1);
  });

  it('should paginate with limit and offset', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN });
    const users = [userFactory(), userFactory(), userFactory()];

    await testDbService.persistUser(adminUser);
    await Promise.all(users.map((u) => testDbService.persistUser(u)));

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/user/all?limit=2&offset=0', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.users).toHaveLength(2);
    expect(data.totalCount).toBe(4);
  });

  it('should sort by sortBy and sortOrder', async () => {
    const adminUser = userFactory({ role: RoleType.ADMIN, email: 'zzz@test.com' });
    const userA = userFactory({ email: 'aaa@test.com' });
    const userB = userFactory({ email: 'bbb@test.com' });

    await Promise.all([
      testDbService.persistUser(adminUser),
      testDbService.persistUser(userB),
      testDbService.persistUser(userA),
    ]);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/user/all?sortBy=email&sortOrder=ASC', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.users[0].email).toBe('aaa@test.com');
    expect(data.users[1].email).toBe('bbb@test.com');
    expect(data.users[2].email).toBe('zzz@test.com');
  });

  it('should search in email, firstName, lastName', async () => {
    const adminUser = userFactory({
      role: RoleType.ADMIN,
      email: 'admin@test.com',
      firstName: 'Admin',
      lastName: 'User',
    });
    const matchUser = userFactory({ email: 'john@example.com', firstName: 'Jane', lastName: 'Doe' });
    const noMatchUser = userFactory({ email: 'other@test.com', firstName: 'Other', lastName: 'Person' });

    await Promise.all([
      testDbService.persistUser(adminUser),
      testDbService.persistUser(matchUser),
      testDbService.persistUser(noMatchUser),
    ]);

    const token = await generateAccessToken({ userId: adminUser.id });

    const response = await app.request('/api/admin/user/all?search=john', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.users).toHaveLength(1);
    expect(data.users[0].email).toBe('john@example.com');
  });

  it('should return 403 Forbidden if user is not admin', async () => {
    const noPermUser = userFactory({ role: RoleType.USER });
    await testDbService.persistUser(noPermUser);
    const token = await generateAccessToken({ userId: noPermUser.id });

    const response = await app.request('/api/admin/user/all', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(403);
  });
});
