import { injectable } from 'inversify';
import { DatabaseError } from 'pg';
import PgBoss, { Job } from 'pg-boss';

import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';

import {
  PgBossClientInterface,
  PgBossScheduleCronOptionsInterface,
  PgBossSendJobOptionsInterface,
  PgBossStartOptionsInterface,
} from './pgboss.interface';
import { ensurePgBossSchema } from './utils/migration';

/**
 * Pure PgBoss wrapper - infrastructure only, no domain dependencies.
 * Use QueueManagerAdapter in adapters/ for domain integration.
 */
@injectable()
export class PgBossClient implements PgBossClientInterface {
  private boss: PgBoss;
  constructor(private logger?: LoggerInterface) {}

  async start(dbUrl: string, options?: PgBossStartOptionsInterface): Promise<void> {
    if (options?.autoMigrate) {
      const migrationResult = await ensurePgBossSchema(dbUrl, this.logger);
      if (!migrationResult.success) {
        throw new Error(`PgBoss schema setup failed: ${migrationResult.error}`);
      }
    }

    this.boss = new PgBoss({ connectionString: dbUrl });
    await this.boss.start();
    this.logger?.debug('PgBossClient started');
  }

  async stop(): Promise<void> {
    this.checkBoss();
    await this.boss.stop({ graceful: true });
    this.logger?.debug('PgBossClient stopped');
  }

  async createQueue(queueName: string): Promise<void> {
    this.checkBoss();
    try {
      await this.boss.createQueue(queueName);
      this.logger?.debug(`Queue ${queueName} created`);
    } catch (error) {
      if (error instanceof DatabaseError) {
        if (error.table !== 'queue' || error.routine !== '_bt_check_unique') {
          throw error;
        }
      } else {
        throw error;
      }
    }
  }

  async removeQueue(queue: string): Promise<void> {
    this.checkBoss();
    await this.boss.deleteQueue(queue);
    this.logger?.debug(`Queue ${queue} removed`);
  }

  async sendJob(queue: string, data: object, options?: PgBossSendJobOptionsInterface): Promise<string | null> {
    this.checkBoss();
    const sendOptions: { retryLimit?: number; retryDelay?: number; retryBackoff?: boolean } = {};
    if (options?.retryLimit !== undefined) {
      sendOptions.retryLimit = options.retryLimit;
    }
    if (options?.retryDelay !== undefined) {
      sendOptions.retryDelay = options.retryDelay;
    }
    if (options?.retryBackoff !== undefined) {
      sendOptions.retryBackoff = options.retryBackoff;
    }
    const jobId = await this.boss.send(queue, data, sendOptions);
    this.logger?.debug(`Job sent to queue ${queue}`);
    return jobId;
  }

  async scheduleCron({ queue, cronTime, data }: PgBossScheduleCronOptionsInterface): Promise<void> {
    this.checkBoss();
    await this.boss.schedule(queue, cronTime, data);
    this.logger?.debug(`Job scheduled to queue ${queue} with cron ${cronTime}`);
  }

  async removeSchedule(scheduleName: string): Promise<void> {
    this.checkBoss();
    await this.boss.unschedule(scheduleName);
    this.logger?.debug(`Job unscheduled from queue ${scheduleName}`);
  }

  async getAllScheduleIds(): Promise<string[]> {
    this.checkBoss();
    return (await this.boss.getSchedules()).map((schedule) => schedule.name);
  }

  async setupWorker(queue: string, handler: (data: unknown) => Promise<unknown>): Promise<void> {
    this.checkBoss();
    await this.boss.work(queue, async ([job]: Job[]) => {
      const output = await handler(job.data);
      return output;
    });
    this.logger?.debug(`[Worker] setup for queue ${queue}`);
  }

  async offWork(queue: string): Promise<void> {
    this.checkBoss();
    await this.boss.offWork(queue);
    this.logger?.debug(`[Worker] stopped for queue ${queue}`);
  }

  private checkBoss(): void {
    if (!this.boss) {
      throw new Error('PgBossClient not initialized');
    }
  }
}
