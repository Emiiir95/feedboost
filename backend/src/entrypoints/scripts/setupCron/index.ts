import 'reflect-metadata';
import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';
import { QueueManagerInterface } from '@/domain/interfaces/adapters/queueManager.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';

import { crons } from './crons';

export async function setupCron() {
  const envConfig = mainContainer.get<EnvConfigInterface>(TYPES.EnvConfig);
  const queueManager = mainContainer.get<QueueManagerInterface>(TYPES.QueueManager);

  await queueManager.start(envConfig.dbUrl);

  await queueManager.removeOldSchedules(crons.map((cron) => cron.queue));
  await Promise.all(crons.map((cron) => queueManager.scheduleCron(cron)));

  await queueManager.stop();
}

void setupCron();
