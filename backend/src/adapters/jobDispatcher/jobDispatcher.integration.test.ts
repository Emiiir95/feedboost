import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach, inject } from 'vitest';

import { JobDispatcherInterface } from '@/domain/interfaces/adapters/jobDispatcher.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { PgBossClientInterface } from '@/infrastructure/pgboss/pgboss.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { TestQueueService } from '@/configuration/tests/testQueue.service';
import { QueueName } from '@/domain/enums/queues.enum';
import { PgBossClient } from '@/infrastructure/pgboss/pgboss';

import { JobDispatcher } from './jobDispatcher';

describe('JobDispatcher Integration', () => {
  let jobDispatcher: JobDispatcherInterface;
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

    // Rebind to real JobDispatcher (global setup mocks it)
    mainContainer.rebind<JobDispatcherInterface>(TYPES.JobDispatcher).to(JobDispatcher);

    // Get jobDispatcher with real QueueManager
    jobDispatcher = mainContainer.get<JobDispatcherInterface>(TYPES.JobDispatcher);
  });

  afterEach(async () => {
    await testQueueService.clear();
  });

  // Recreate queues before each test (clear() removes them)
  beforeEach(async () => {
    const pgBossClient = mainContainer.get<PgBossClientInterface>(TYPES.PgBossClient);
    await pgBossClient.createQueue(QueueName.TEST_QUEUE);
  });

  afterAll(async () => {
    await testQueueService.close();
  });

  describe('testQueue', () => {
    it('should send job to TEST_QUEUE queue', async () => {
      await jobDispatcher.testQueue();

      // Verify job is in the queue (pg-boss 11: fetch returns array)
      const jobs = await testQueueService.boss.fetch(QueueName.TEST_QUEUE);
      expect(jobs).toHaveLength(1);
      expect(jobs[0].data).toEqual({});
    });
  });
});
