import { Schedule } from 'pg-boss';
import { describe, it, expect, beforeAll, afterAll, afterEach, inject } from 'vitest';

import { QueueManagerInterface } from '@/domain/interfaces/adapters/queueManager.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { PgBossClientInterface } from '@/infrastructure/pgboss/pgboss.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { TestQueueService } from '@/configuration/tests/testQueue.service';
import { PgBossClient } from '@/infrastructure/pgboss/pgboss';

import { QueueManager } from './queueManager';

describe('QueueManager Integration', () => {
  let queueManager: QueueManagerInterface;
  let testQueueService: TestQueueService;

  beforeAll(async () => {
    const postgresUri = inject('postgresUri');

    // Setup test queue service for verification
    testQueueService = await TestQueueService.setup(postgresUri);

    // Rebind to real PgBossClient for this integration test
    const logger = mainContainer.get<LoggerInterface>(TYPES.Logger);
    const realPgBossClient = new PgBossClient(logger);
    await realPgBossClient.start(postgresUri);

    mainContainer.rebind<PgBossClientInterface>(TYPES.PgBossClient).toConstantValue(realPgBossClient);

    // Rebind to real QueueManager
    mainContainer.rebind<QueueManagerInterface>(TYPES.QueueManager).to(QueueManager);

    queueManager = mainContainer.get<QueueManagerInterface>(TYPES.QueueManager);
  });

  afterEach(async () => {
    await testQueueService.clear();
  });

  afterAll(async () => {
    await testQueueService.close();
  });

  describe('removeOldSchedules', () => {
    it('should remove schedules not in activeCron list', async () => {
      // Setup: create queues and schedules
      const scheduleNames = ['active-schedule', 'old-schedule-1', 'old-schedule-2'];
      for (const name of scheduleNames) {
        await testQueueService.boss.createQueue(name);
        await testQueueService.boss.schedule(name, '*/5 * * * *', { test: 'data' });
      }

      // Act: remove old schedules, keep only active-schedule
      await queueManager.removeOldSchedules(['active-schedule']);

      // Assert
      const remainingSchedules = await testQueueService.boss.getSchedules();
      expect(remainingSchedules.length).toBe(1);
      expect(remainingSchedules[0].name).toBe('active-schedule');
    });

    it('should keep multiple active schedules', async () => {
      const scheduleNames = ['keep-1', 'keep-2', 'remove-me'];
      for (const name of scheduleNames) {
        await testQueueService.boss.createQueue(name);
        await testQueueService.boss.schedule(name, '*/10 * * * *', { test: 'data' });
      }

      await queueManager.removeOldSchedules(['keep-1', 'keep-2']);

      const remainingSchedules = await testQueueService.boss.getSchedules();
      const remainingNames = remainingSchedules.map((s: Schedule) => s.name);
      expect(remainingSchedules.length).toBe(2);
      expect(remainingNames).toContain('keep-1');
      expect(remainingNames).toContain('keep-2');
      expect(remainingNames).not.toContain('remove-me');
    });

    it('should not remove anything if all schedules are active', async () => {
      const scheduleNames = ['active-1', 'active-2'];
      for (const name of scheduleNames) {
        await testQueueService.boss.createQueue(name);
        await testQueueService.boss.schedule(name, '*/15 * * * *', { test: 'data' });
      }

      await queueManager.removeOldSchedules(['active-1', 'active-2']);

      const remainingSchedules = await testQueueService.boss.getSchedules();
      expect(remainingSchedules.length).toBe(2);
    });
  });

  describe('sendJob', () => {
    it('should send job to queue and return job id', async () => {
      const queueName = 'test-send-job';
      const jobData = { action: 'test', value: 123 };
      await testQueueService.boss.createQueue(queueName);

      const jobId = await queueManager.sendJob(queueName, jobData);

      expect(jobId).not.toBeNull();
      if (!jobId) {
        throw new Error('Job ID is null');
      }

      const job = await testQueueService.boss.getJobById(queueName, jobId);
      expect(job).not.toBeNull();
      expect(job?.data).toEqual(jobData);
    });
  });

  describe('scheduleCron', () => {
    it('should schedule a cron job', async () => {
      const queueName = 'test-cron-queue';
      await queueManager.createQueue(queueName);

      await queueManager.scheduleCron({
        queue: queueName,
        cronTime: '0 0 * * *', // Daily at midnight
        data: { type: 'daily-task' },
      });

      const schedules = await testQueueService.boss.getSchedules();
      const schedule = schedules.find((s: Schedule) => s.name === queueName);
      expect(schedule).toBeDefined();
      expect(schedule?.cron).toBe('0 0 * * *');
    });
  });

  describe('getAllScheduleIds', () => {
    it('should return all schedule names', async () => {
      const scheduleNames = ['schedule-a', 'schedule-b', 'schedule-c'];
      for (const name of scheduleNames) {
        await testQueueService.boss.createQueue(name);
        await testQueueService.boss.schedule(name, '*/30 * * * *', {});
      }

      const ids = await queueManager.getAllScheduleIds();

      expect(ids).toContain('schedule-a');
      expect(ids).toContain('schedule-b');
      expect(ids).toContain('schedule-c');
    });
  });
});
