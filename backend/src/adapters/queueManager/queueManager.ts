import { inject, injectable } from 'inversify';

import {
  QueueManagerInterface,
  QueueManagerStartOptionsInterface,
  ScheduleCronOptionsInterface,
  SendJobOptionsInterface,
} from '@/domain/interfaces/adapters/queueManager.interface';
import { PgBossClientInterface } from '@/infrastructure/pgboss/pgboss.interface';

import { TYPES } from '@/configuration/di/types';
import { QueueName } from '@/domain/enums/queues.enum';

/**
 * Adapter implementing QueueManagerInterface using PgBossClient.
 * This bridges the domain interface with the infrastructure implementation.
 */
@injectable()
export class QueueManager implements QueueManagerInterface {
  constructor(@inject(TYPES.PgBossClient) private client: PgBossClientInterface) {}

  async start(dbUrl: string, options?: QueueManagerStartOptionsInterface): Promise<void> {
    const result = await this.client.start(dbUrl, options);
    for (const queue of Object.values(QueueName)) {
      await this.client.createQueue(queue);
    }
    return result;
  }

  stop(): Promise<void> {
    return this.client.stop();
  }

  createQueue(queue: string): Promise<void> {
    return this.client.createQueue(queue);
  }

  removeQueue(queue: string): Promise<void> {
    return this.client.removeQueue(queue);
  }

  sendJob(queue: string, data: object, options?: SendJobOptionsInterface): Promise<string | null> {
    return this.client.sendJob(queue, data, options);
  }

  scheduleCron(options: ScheduleCronOptionsInterface): Promise<void> {
    return this.client.scheduleCron(options);
  }

  removeSchedule(scheduleName: string): Promise<void> {
    return this.client.removeSchedule(scheduleName);
  }

  async removeOldSchedules(activeCron: string[]): Promise<void> {
    const schedules = await this.client.getAllScheduleIds();
    for (const schedule of schedules) {
      if (!activeCron.includes(schedule)) {
        await this.client.removeSchedule(schedule);
      }
    }
  }

  getAllScheduleIds(): Promise<string[]> {
    return this.client.getAllScheduleIds();
  }

  setupWorker(queue: string, handler: (data: unknown) => Promise<unknown>): Promise<void> {
    return this.client.setupWorker(queue, handler);
  }

  offWork(queue: string): Promise<void> {
    return this.client.offWork(queue);
  }
}
