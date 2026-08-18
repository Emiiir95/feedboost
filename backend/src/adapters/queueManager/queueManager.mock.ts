import { Mocked, vi } from 'vitest';

import { QueueManagerInterface } from '@/domain/interfaces/adapters/queueManager.interface';

export const getQueueManagerMock = (): Mocked<QueueManagerInterface> => ({
  start: vi.fn().mockResolvedValue(undefined),
  stop: vi.fn().mockResolvedValue(undefined),
  createQueue: vi.fn().mockResolvedValue(undefined),
  removeQueue: vi.fn().mockResolvedValue(undefined),
  sendJob: vi.fn().mockResolvedValue(undefined),
  scheduleCron: vi.fn().mockResolvedValue(undefined),
  removeSchedule: vi.fn().mockResolvedValue(undefined),
  removeOldSchedules: vi.fn().mockResolvedValue(undefined),
  getAllScheduleIds: vi.fn().mockResolvedValue([]),
  setupWorker: vi.fn().mockResolvedValue(undefined),
  offWork: vi.fn().mockResolvedValue(undefined),
});
