import { Hono } from 'hono';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { mainContainer } from '@/configuration/di/mainContainer';

import { requireHttpsMiddleware } from './requireHttps.middleware';

// Mock the mainContainer
vi.mock('@/configuration/di/mainContainer', () => ({
  mainContainer: {
    get: vi.fn(),
  },
}));

describe('requireHttpsMiddleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should allow request in development mode', async () => {
    vi.mocked(mainContainer.get).mockReturnValue({ nodeEnv: 'development' });

    const app = new Hono();
    app.use(requireHttpsMiddleware);
    app.get('/', (c) => c.text('OK'));

    const res = await app.request('/');
    expect(res.status).toBe(200);
  });

  it('should allow request in test mode', async () => {
    vi.mocked(mainContainer.get).mockReturnValue({ nodeEnv: 'test' });

    const app = new Hono();
    app.use(requireHttpsMiddleware);
    app.get('/', (c) => c.text('OK'));

    const res = await app.request('/');
    expect(res.status).toBe(200);
  });

  it('should allow HTTPS request in production', async () => {
    vi.mocked(mainContainer.get).mockReturnValue({ nodeEnv: 'production' });

    const app = new Hono();
    app.use(requireHttpsMiddleware);
    app.get('/', (c) => c.text('OK'));

    const res = await app.request('/', {
      headers: { 'x-forwarded-proto': 'https' },
    });
    expect(res.status).toBe(200);
  });

  it('should reject HTTP request in production', async () => {
    vi.mocked(mainContainer.get).mockReturnValue({ nodeEnv: 'production' });

    const app = new Hono();
    app.use(requireHttpsMiddleware);
    app.get('/', (c) => c.text('OK'));

    const res = await app.request('/', {
      headers: { 'x-forwarded-proto': 'http' },
    });
    expect(res.status).toBe(403);
  });

  it('should reject request without proto header in production', async () => {
    vi.mocked(mainContainer.get).mockReturnValue({ nodeEnv: 'production' });

    const app = new Hono();
    app.use(requireHttpsMiddleware);
    app.get('/', (c) => c.text('OK'));

    const res = await app.request('/');
    expect(res.status).toBe(403);
  });
});
