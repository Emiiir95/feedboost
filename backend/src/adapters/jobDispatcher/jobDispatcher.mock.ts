import { Mocked, vi } from 'vitest';

import { JobDispatcherInterface } from '@/domain/interfaces/adapters/jobDispatcher.interface';

export const getJobDispatcherMock = (): Mocked<JobDispatcherInterface> => ({
  clearExpiredTokens: vi.fn().mockResolvedValue(undefined),
  testQueue: vi.fn().mockResolvedValue(undefined),
});
