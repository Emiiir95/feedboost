import 'reflect-metadata';

import { AppError } from '@/application/errors/app.error';

import { getLoggerMock } from '@/adapters/logger/logger.mock';

// Unit tests must not build the real logger — its lazy fallback instantiates EnvConfig (a full Zod
// parse) + a pino instance on the first thrown AppError. A noop mock keeps error construction pure.
AppError.setLogger(getLoggerMock());
