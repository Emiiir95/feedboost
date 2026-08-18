import { createGcpLoggingPinoConfig } from '@google-cloud/pino-logging-gcp-config';
import { injectable } from 'inversify';
import pino, { LoggerOptions } from 'pino';

import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';

import { EnvConfig } from '@/adapters/envConfig/envConfig';
import { asyncLocalStorage } from '@/entrypoints/api/middlewares/requestId/requestId.middleware';

// pino-pretty options for local development
const developmentPrettyPrintOptions = {
  target: 'pino-pretty',
  options: {
    colorize: true,
    translateTime: 'SYS:standard',
    ignore: 'pid,hostname,level,severity',
    messageFormat: '{requestId} {if err.stack}{err.stack}{else}{if err.message}{err.message}{end}{end} {msg}',
  },
};

@injectable()
export class Logger implements LoggerInterface {
  private logger: pino.Logger;
  private gcpProjectId?: string;

  constructor() {
    const envConfig = new EnvConfig();
    const isProduction = envConfig.nodeEnv === 'production';
    this.gcpProjectId = envConfig.gcpProjectId;

    if (isProduction) {
      // Official Google Cloud package for first-class Cloud Logging integration
      // (severity, timestamp, insertId, stack_trace, etc.). The 'as LoggerOptions'
      // cast is needed because the package pins a slightly different pino type internally.
      const gcpConfig = createGcpLoggingPinoConfig(
        {
          serviceContext: {
            service: envConfig.projectName,
            version: process.env.K_REVISION || '1.0.0', // Cloud Run revision ID
          },
        },
        {
          level: envConfig.logLevel,
        },
      ) as LoggerOptions;
      this.logger = pino(gcpConfig);
    } else {
      const developmentPinoOptions: LoggerOptions = {
        level: envConfig.logLevel,
        transport: developmentPrettyPrintOptions,
      };
      this.logger = pino(developmentPinoOptions);
    }
  }

  private getBaseContext(): Record<string, unknown> {
    const store = asyncLocalStorage.getStore();
    const context: Record<string, unknown> = {};

    if (store?.requestId) {
      context.requestId = store.requestId;
    }

    // Trace correlation for Cloud Logging: ties logs to the HTTP request in Cloud Run.
    if (store?.traceId && this.gcpProjectId) {
      context['logging.googleapis.com/trace'] = `projects/${this.gcpProjectId}/traces/${store.traceId}`;
      if (store.spanId) {
        context['logging.googleapis.com/spanId'] = store.spanId;
      }
    }

    return context;
  }

  debug(message: string, context?: Record<string, unknown>): void {
    this.logger.debug({ ...this.getBaseContext(), ...context }, message);
  }

  info(message: string, context?: Record<string, unknown>): void {
    this.logger.info({ ...this.getBaseContext(), ...context }, message);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    this.logger.warn({ ...this.getBaseContext(), ...context }, message);
  }

  error(message: string, error?: unknown, context?: Record<string, unknown>): void {
    const errorObj = error instanceof Error ? error : undefined;
    this.logger.error(
      {
        ...this.getBaseContext(),
        ...context,
        err: errorObj,
        // stack_trace is recognized by Google Error Reporting
        stack_trace: errorObj?.stack,
      },
      message,
    );
  }
}
