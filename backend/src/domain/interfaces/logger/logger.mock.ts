import { vi, Mocked } from 'vitest';

import { LoggerInterface } from './logger.interface';

export const getLoggerMock = (): Mocked<LoggerInterface> => ({
  debug: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
});
