/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { describe, expect, it } from 'vitest';

import { BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { userFactory } from '@/domain/entities/user/user.factory';
import { AppSuccessCodes } from '@/entrypoints/api/helpers/hono.helper';

/**
 * E2E golden path: one admin's full journey across every layer (HTTP → use case → DB).
 * Steps CHAIN on each other — the access token issued by login authenticates the
 * writes, and the id/slug returned by create drives the read + delete. Real tokens,
 * real HTTP calls (`app.request`), real Postgres (TestContainers) — no SDK, no mocks.
 */
describe('E2E — admin blogpost lifecycle (login → create → read → delete)', () => {
  const ADMIN_EMAIL = 'admin.e2e@example.com';
  const ADMIN_PASSWORD = 'SecureP@ss123';

  const seedAdmin = async () => {
    const admin = userFactory({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: RoleType.ADMIN,
      emailVerified: true,
    });
    await testDbService.persistUser(admin);
    return admin;
  };

  const login = (email: string, password: string) =>
    app.request('/api/public/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      headers: new Headers({ 'Content-Type': 'application/json' }),
    });

  it('logs in, then creates → reads → deletes a blogpost with the issued token', async () => {
    await seedAdmin();

    // Step 1 — Log in, capture the issued access token.
    const loginResponse = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
    expect(loginResponse.status).toBe(200);
    const { accessToken } = await loginResponse.json();
    expect(typeof accessToken).toBe('string');

    const authHeaders = {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    };

    // Step 2 — Create a blogpost, authenticated by that token.
    const slug = 'e2e-golden-path';
    const createResponse = await app.request('/api/editor/blogpost', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        slug,
        status: BlogpostStatus.ACTIVE,
        title: 'E2E golden path',
        extract: 'A chained end-to-end scenario.',
        content: 'Created, read, then deleted through the real HTTP layer.',
      }),
    });
    expect(createResponse.status).toBe(201);
    const created = await createResponse.json();
    expect(created.code).toBe(AppSuccessCodes.BLOGPOST_CREATED);
    const blogpostId = created.context.id as string;
    expect(blogpostId).toBeDefined();

    // Step 3 — Read it back through the public endpoint (by slug).
    const getResponse = await app.request(`/api/public/blogpost/${slug}`);
    expect(getResponse.status).toBe(200);
    const fetched = await getResponse.json();
    expect(fetched.blogpost.title).toBe('E2E golden path');

    // Step 4 — Delete it, again with the issued token.
    const deleteResponse = await app.request(`/api/editor/blogpost/${blogpostId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(deleteResponse.status).toBe(200);
    const deleted = await deleteResponse.json();
    expect(deleted.code).toBe(AppSuccessCodes.BLOGPOST_DELETED);

    // Step 5 — It is gone.
    const getAfterDelete = await app.request(`/api/public/blogpost/${slug}`);
    expect(getAfterDelete.status).toBe(404);
  });

  it('rejects a create when the request is unauthenticated', async () => {
    await seedAdmin();

    const response = await app.request('/api/editor/blogpost', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: 'should-not-exist',
        status: BlogpostStatus.ACTIVE,
        title: 'Nope',
        extract: 'No token, no write.',
        content: 'This must never be created.',
      }),
    });

    expect(response.status).toBe(401);
  });

  it('rejects a login with the wrong password', async () => {
    await seedAdmin();

    const response = await login(ADMIN_EMAIL, 'WrongPassword999!');

    expect(response.status).not.toBe(200);
    expect([400, 401, 404]).toContain(response.status);
  });
});
