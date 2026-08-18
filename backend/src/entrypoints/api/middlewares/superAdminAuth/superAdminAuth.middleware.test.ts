import { Hono } from 'hono';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { mainContainer } from '@/configuration/di/mainContainer';

import { superAdminAuthMiddleware } from './superAdminAuth.middleware';

// Mock the mainContainer
vi.mock('@/configuration/di/mainContainer', () => ({
  mainContainer: {
    get: vi.fn(),
  },
}));

describe('superAdminAuthMiddleware', () => {
  const mockEnvConfig = {
    superAdminLogin: 'admin',
    superAdminPassword: 'secret123',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(mainContainer.get).mockReturnValue(mockEnvConfig);
  });

  it('should allow request with valid credentials', async () => {
    const app = new Hono();
    app.use(superAdminAuthMiddleware);
    app.get('/', (c) => c.text('OK'));

    const credentials = Buffer.from('admin:secret123').toString('base64');
    const res = await app.request('/', {
      headers: { Authorization: `Basic ${credentials}` },
    });

    expect(res.status).toBe(200);
    expect(await res.text()).toBe('OK');
  });

  it('should reject request with invalid password', async () => {
    const app = new Hono();
    app.use(superAdminAuthMiddleware);
    app.get('/', (c) => c.text('OK'));

    const credentials = Buffer.from('admin:wrongpassword').toString('base64');
    const res = await app.request('/', {
      headers: { Authorization: `Basic ${credentials}` },
    });

    expect(res.status).toBe(401);
  });

  it('should reject request with invalid username', async () => {
    const app = new Hono();
    app.use(superAdminAuthMiddleware);
    app.get('/', (c) => c.text('OK'));

    const credentials = Buffer.from('wronguser:secret123').toString('base64');
    const res = await app.request('/', {
      headers: { Authorization: `Basic ${credentials}` },
    });

    expect(res.status).toBe(401);
  });

  it('should reject request without credentials', async () => {
    const app = new Hono();
    app.use(superAdminAuthMiddleware);
    app.get('/', (c) => c.text('OK'));

    const res = await app.request('/');

    expect(res.status).toBe(401);
  });

  it('should include WWW-Authenticate header with realm', async () => {
    const app = new Hono();
    app.use(superAdminAuthMiddleware);
    app.get('/', (c) => c.text('OK'));

    const res = await app.request('/');

    expect(res.headers.get('WWW-Authenticate')).toContain('Super Admin Area');
  });
});
