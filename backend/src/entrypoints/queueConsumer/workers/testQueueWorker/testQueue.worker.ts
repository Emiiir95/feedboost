import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { QueueName } from '@/domain/enums/queues.enum';

import { WorkerInterface } from '..';

export const getTestQueueWorker = (): WorkerInterface => {
  const logger = mainContainer.get<LoggerInterface>(TYPES.Logger);
  return {
    queue: QueueName.TEST_QUEUE,
    handler: async (data?: unknown) => {
      logger.info('[Worker] Test queue job executed successfully', { data });
      return Promise.resolve({ success: true });
    },
  };
};
