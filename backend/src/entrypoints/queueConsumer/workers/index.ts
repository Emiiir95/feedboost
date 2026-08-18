import { QueueName } from '@/domain/enums/queues.enum';

import { getClearExpiredTokenWorker } from './clearExpiredTokenWorker/clearExpireToken.worker';
import { getTestQueueWorker } from './testQueueWorker/testQueue.worker';

export interface WorkerInterface {
  queue: QueueName;
  handler: (data: unknown) => Promise<unknown>;
}

export const workers = [getClearExpiredTokenWorker(), getTestQueueWorker()];
