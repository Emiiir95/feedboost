import { QueueManagerInterface } from '@/domain/interfaces/adapters/queueManager.interface';

import { AppError } from '@/application/errors/app.error';
import { AppErrorCodes } from '@/application/errors/app.error.codes';
import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { QueueName } from '@/domain/enums/queues.enum';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';

import { queueSpawnSchema, QueueSpawnResponse } from './schema';

const queueSpawnRoute = getHonoApp();

/**
 * Spawn a job to a specific queue
 * POST /api/super-admin/queue/spawn/:queueName
 *
 * This endpoint is intentionally not documented in OpenAPI (hidden from public docs)
 */
queueSpawnRoute.post('/:queueName', async (c) => {
  const queueName = c.req.param('queueName');
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const rawBody: Record<string, unknown> = await c.req.json().catch(() => ({}));
  const data = queueSpawnSchema.body.parse(rawBody);

  // Validate queue exists in enum
  const validQueues = Object.values(QueueName);
  if (!validQueues.includes(queueName as QueueName)) {
    throw new AppError({
      code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
      message: `Invalid queue name: ${queueName}`,
      context: { providedQueue: queueName, availableQueues: validQueues },
    });
  }

  const queueManager = mainContainer.get<QueueManagerInterface>(TYPES.QueueManager);

  const jobId = await queueManager.sendJob(queueName, data, { retryLimit: 1 });

  const response: QueueSpawnResponse = { success: true, jobId };
  return c.json(response, 200);
});

export { queueSpawnRoute };
