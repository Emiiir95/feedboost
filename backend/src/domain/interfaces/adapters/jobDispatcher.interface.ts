/**
 * High-level interface for dispatching typed jobs to queues.
 * Each method corresponds to a specific job type with validated options.
 */

export interface ClearExpiredTokensOptionsInterface {
  // No options needed for this job
}

export interface JobDispatcherInterface {
  clearExpiredTokens(options?: ClearExpiredTokensOptionsInterface): Promise<void>;
  testQueue(): Promise<void>;
}
