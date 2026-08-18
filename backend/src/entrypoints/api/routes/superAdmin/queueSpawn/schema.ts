import { z } from 'zod';

export const queueSpawnSchema = {
  params: z.object({
    queueName: z.string(),
  }),
  body: z.record(z.unknown()).optional().default({}),
  response: z.object({
    success: z.literal(true),
    jobId: z.string().nullable(),
  }),
};

export type QueueSpawnParams = z.infer<typeof queueSpawnSchema.params>;
export type QueueSpawnBody = z.infer<typeof queueSpawnSchema.body>;
export type QueueSpawnResponse = z.infer<typeof queueSpawnSchema.response>;
