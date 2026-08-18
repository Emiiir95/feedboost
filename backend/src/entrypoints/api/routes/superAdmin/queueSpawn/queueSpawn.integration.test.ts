import { describe, expect, it } from 'vitest';

import { EnvConfig } from '@/adapters/envConfig/envConfig';
import { app } from '@/configuration/tests/vitest.containers.setup';
import { QueueName } from '@/domain/enums/queues.enum';

const envConfig = new EnvConfig();

describe('Super Admin Queue Spawn API', () => {
  const validCredentials = Buffer.from(`${envConfig.superAdminLogin}:${envConfig.superAdminPassword}`).toString(
    'base64',
  );
  const invalidCredentials = Buffer.from('admin:wrong-password').toString('base64');

  describe('POST /api/super-admin/queue/spawn/:queueName', () => {
    it('should spawn a job to a valid queue with valid credentials', async () => {
      const response = await app.request(`/api/super-admin/queue/spawn/${QueueName.TEST_QUEUE}`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${validCredentials}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: { testKey: 'testValue' } }),
      });

      expect(response.status).toBe(200);

      const responseData = (await response.json()) as { success: boolean; jobId: string | null };
      expect(responseData.success).toBe(true);
      expect(responseData.jobId).toBeDefined();
    });

    it('should spawn a job with empty data', async () => {
      const response = await app.request(`/api/super-admin/queue/spawn/${QueueName.TEST_QUEUE}`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${validCredentials}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(200);
      const responseData = (await response.json()) as { success: boolean };
      expect(responseData.success).toBe(true);
    });

    it('should return 400 for invalid queue name', async () => {
      const response = await app.request('/api/super-admin/queue/spawn/invalid-queue-name', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${validCredentials}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: {} }),
      });

      expect(response.status).toBe(400);

      const responseData = (await response.json()) as {
        code: string;
        context: { providedQueue: string; availableQueues: string[] };
      };
      expect(responseData.code).toBe('BAD_REQUEST_INVALID_DATA');
      expect(responseData.context.providedQueue).toBe('invalid-queue-name');
      expect(responseData.context.availableQueues).toBeDefined();
    });

    it('should return 401 without credentials', async () => {
      const response = await app.request(`/api/super-admin/queue/spawn/${QueueName.TEST_QUEUE}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: {} }),
      });

      expect(response.status).toBe(401);
    });

    it('should return 401 with invalid credentials', async () => {
      const response = await app.request(`/api/super-admin/queue/spawn/${QueueName.TEST_QUEUE}`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${invalidCredentials}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: {} }),
      });

      expect(response.status).toBe(401);
    });
  });
});
