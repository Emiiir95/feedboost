import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';

import { asyncLocalStorage } from '@/entrypoints/api/middlewares/requestId/requestId.middleware';

import { Logger } from './logger';

// Mock EnvConfig
vi.mock('@/adapters/envConfig/envConfig', () => ({
  EnvConfig: class MockEnvConfig {
    nodeEnv = 'development';
    logLevel = 'debug';
    projectName = 'starter-test';
    gcpProjectId: string | undefined = undefined;
  },
}));

// Mock the GCP pino config package
vi.mock('@google-cloud/pino-logging-gcp-config', () => ({
  createGcpLoggingPinoConfig: vi.fn().mockReturnValue({
    level: 'debug',
  }),
}));

describe('Logger', () => {
  let logger: Logger;

  beforeEach(() => {
    vi.clearAllMocks();
    logger = new Logger();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('debug', () => {
    it('should log a debug message', () => {
      const message = 'debug message';
      const context = { userId: '123' };
      const spy = vi.spyOn(logger['logger'], 'debug');

      logger.debug(message, context);

      expect(spy).toHaveBeenCalledWith(expect.objectContaining(context), message);
    });
  });

  describe('info', () => {
    it('should log an info message', () => {
      const message = 'info message';
      const context = { userId: '123' };
      const spy = vi.spyOn(logger['logger'], 'info');

      logger.info(message, context);

      expect(spy).toHaveBeenCalledWith(expect.objectContaining(context), message);
    });
  });

  describe('warn', () => {
    it('should log a warn message', () => {
      const message = 'warn message';
      const context = { userId: '123' };
      const spy = vi.spyOn(logger['logger'], 'warn');

      logger.warn(message, context);

      expect(spy).toHaveBeenCalledWith(expect.objectContaining(context), message);
    });
  });

  describe('error', () => {
    it('should log an error message with error object', () => {
      const message = 'error message';
      const error = new Error('test error');
      const context = { userId: '123' };
      const spy = vi.spyOn(logger['logger'], 'error');

      logger.error(message, error, context);

      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: '123',
          err: error,
          stack_trace: error.stack,
        }),
        message,
      );
    });

    it('should handle non-Error objects gracefully', () => {
      const message = 'error message';
      const notAnError = 'just a string';
      const spy = vi.spyOn(logger['logger'], 'error');

      logger.error(message, notAnError);

      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          err: undefined,
          stack_trace: undefined,
        }),
        message,
      );
    });
  });

  describe('request context integration', () => {
    it('should include requestId from asyncLocalStorage', () => {
      const spy = vi.spyOn(logger['logger'], 'info');

      asyncLocalStorage.run({ requestId: 'test-request-123' }, () => {
        logger.info('test message');
      });

      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ requestId: 'test-request-123' }), 'test message');
    });

    it('should include trace context when gcpProjectId is set', () => {
      const loggerWithGcp = new Logger();
      (loggerWithGcp as unknown as { gcpProjectId: string }).gcpProjectId = 'test-project';

      const spy = vi.spyOn(loggerWithGcp['logger'], 'info');

      asyncLocalStorage.run(
        {
          requestId: 'req-123',
          traceId: 'trace-abc',
          spanId: 'span-xyz',
        },
        () => {
          loggerWithGcp.info('test message');
        },
      );

      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          requestId: 'req-123',
          'logging.googleapis.com/trace': 'projects/test-project/traces/trace-abc',
          'logging.googleapis.com/spanId': 'span-xyz',
        }),
        'test message',
      );
    });

    it('should not include trace context when gcpProjectId is not set', () => {
      const spy = vi.spyOn(logger['logger'], 'info');

      asyncLocalStorage.run(
        {
          requestId: 'req-123',
          traceId: 'trace-abc',
          spanId: 'span-xyz',
        },
        () => {
          logger.info('test message');
        },
      );

      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          requestId: 'req-123',
        }),
        'test message',
      );

      const calledWith = spy.mock.calls[0]?.[0] as unknown as Record<string, unknown> | undefined;
      expect(calledWith?.['logging.googleapis.com/trace']).toBeUndefined();
      expect(calledWith?.['logging.googleapis.com/spanId']).toBeUndefined();
    });
  });
});
