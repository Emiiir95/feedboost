export interface ScheduleCronOptionsInterface {
  queue: string;
  cronTime: string;
  data: object;
}

export interface QueueManagerStartOptionsInterface {
  autoMigrate?: boolean;
}

export interface SendJobOptionsInterface {
  retryLimit?: number;
  retryDelay?: number;
  retryBackoff?: boolean;
}

/**
 * Interface abstraite pour la gestion des queues.
 * L'implémentation technique (pg-boss) est dans infrastructure/pgboss/
 */
export interface QueueManagerInterface {
  start(dbUrl: string, options?: QueueManagerStartOptionsInterface): Promise<void>;
  stop(): Promise<void>;
  createQueue(queue: string): Promise<void>;
  removeQueue(queue: string): Promise<void>;
  sendJob(queue: string, data: object, options?: SendJobOptionsInterface): Promise<string | null>;
  scheduleCron(options: ScheduleCronOptionsInterface): Promise<void>;
  removeSchedule(scheduleName: string): Promise<void>;
  removeOldSchedules(activeCron: string[]): Promise<void>;
  getAllScheduleIds(): Promise<string[]>;
  setupWorker(queue: string, handler: (data: unknown) => Promise<unknown>): Promise<void>;
  offWork(queue: string): Promise<void>;
}
