export interface PgBossStartOptionsInterface {
  autoMigrate?: boolean;
}

export interface PgBossScheduleCronOptionsInterface {
  queue: string;
  cronTime: string;
  data: object;
}

export interface PgBossSendJobOptionsInterface {
  retryLimit?: number;
  retryDelay?: number;
  retryBackoff?: boolean;
}

export interface PgBossClientInterface {
  start(dbUrl: string, options?: PgBossStartOptionsInterface): Promise<void>;
  stop(): Promise<void>;
  createQueue(queueName: string): Promise<void>;
  removeQueue(queue: string): Promise<void>;
  sendJob(queue: string, data: object, options?: PgBossSendJobOptionsInterface): Promise<string | null>;
  scheduleCron(options: PgBossScheduleCronOptionsInterface): Promise<void>;
  removeSchedule(scheduleName: string): Promise<void>;
  getAllScheduleIds(): Promise<string[]>;
  setupWorker(queue: string, handler: (data: unknown) => Promise<unknown>): Promise<void>;
  offWork(queue: string): Promise<void>;
}
