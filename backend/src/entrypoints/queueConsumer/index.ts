import 'reflect-metadata';
import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';
import { QueueManagerInterface } from '@/domain/interfaces/adapters/queueManager.interface';
import { ClientDatabaseInterface } from '@/infrastructure/database/clientDatabase/clientDatabase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';

import { workers } from './workers';

export async function setupQueueConsumer() {
  const envConfig = mainContainer.get<EnvConfigInterface>(TYPES.EnvConfig);
  const queueManager = mainContainer.get<QueueManagerInterface>(TYPES.QueueManager);
  const clientDatabase = mainContainer.get<ClientDatabaseInterface>(TYPES.ClientDatabase);

  await clientDatabase.connect(envConfig.dbUrl);
  await queueManager.start(envConfig.dbUrl);

  await Promise.all(workers.map((worker) => queueManager.setupWorker(worker.queue, worker.handler)));
}

void setupQueueConsumer();
