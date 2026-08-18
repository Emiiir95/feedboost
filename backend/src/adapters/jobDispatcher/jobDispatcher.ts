import { inject, injectable } from 'inversify';

import {
  ClearExpiredTokensOptionsInterface,
  JobDispatcherInterface,
} from '@/domain/interfaces/adapters/jobDispatcher.interface';
import { QueueManagerInterface } from '@/domain/interfaces/adapters/queueManager.interface';

import { TYPES } from '@/configuration/di/types';
import { QueueName } from '@/domain/enums/queues.enum';

/**
 * JobDispatcher - high-level typed job dispatch.
 * Provides strongly-typed methods for each job type.
 */
@injectable()
export class JobDispatcher implements JobDispatcherInterface {
  constructor(@inject(TYPES.QueueManager) private queueManager: QueueManagerInterface) {}

  async clearExpiredTokens(data?: ClearExpiredTokensOptionsInterface): Promise<void> {
    await this.queueManager.sendJob(QueueName.CLEAR_EXPIRED_TOKENS, data ?? {});
  }

  async testQueue(data?: unknown): Promise<void> {
    await this.queueManager.sendJob(QueueName.TEST_QUEUE, data ?? {});
  }
}
