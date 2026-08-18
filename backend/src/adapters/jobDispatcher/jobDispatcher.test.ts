import { describe, it, expect, beforeEach, vi } from 'vitest';

import { getQueueManagerMock } from '@/adapters/queueManager/queueManager.mock';

import { JobDispatcher } from './jobDispatcher';

describe('JobDispatcher', () => {
  const queueManagerMock = getQueueManagerMock();
  const jobDispatcher = new JobDispatcher(queueManagerMock);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('testQueue', () => {
    it('should dispatch a tax receipt generation job', async () => {
      await jobDispatcher.testQueue();

      expect(queueManagerMock.sendJob).toHaveBeenCalled();
    });
  });
});
