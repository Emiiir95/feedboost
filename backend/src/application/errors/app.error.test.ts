import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';

import { AppError } from './app.error';
import { AppErrorCodes } from './app.error.interface';

// Mock Logger implementation for testing
class MockLogger implements LoggerInterface {
  debug = vi.fn();
  info = vi.fn();
  warn = vi.fn();
  error = vi.fn();
}

// Type helper to access private static _logger property for testing
interface AppErrorWithLoggerInterface {
  _logger: LoggerInterface | null;
}

describe('AppError', () => {
  let mockLogger: MockLogger;
  let originalLogger: LoggerInterface | null;

  beforeEach(() => {
    // Save original logger
    originalLogger = (AppError as unknown as AppErrorWithLoggerInterface)._logger;

    // Setup mock logger
    mockLogger = new MockLogger();
    AppError.setLogger(mockLogger);
  });

  afterEach(() => {
    // Restore original logger
    if (originalLogger) {
      AppError.setLogger(originalLogger);
    } else {
      // Reset to null if there was no logger
      (AppError as unknown as AppErrorWithLoggerInterface)._logger = null;
    }
  });

  describe('constructor', () => {
    it('should create AppError with all properties', () => {
      const error = new AppError({
        code: AppErrorCodes.INTERNAL_SERVER_ERROR,
        message: 'Test error message',
        context: { testKey: 'testValue' },
        privateContext: { secret: 'value' },
        silent: true, // Silent to avoid logger call
      });

      expect(error).toBeInstanceOf(Error);
      expect(error.code).toBe(AppErrorCodes.INTERNAL_SERVER_ERROR);
      expect(error.message).toBe('Test error message');
      expect(error.context).toEqual({ testKey: 'testValue' });
      expect(error.privateContext).toEqual({ secret: 'value' });
      expect(error.isAppError).toBe(true);
    });

    it('should log error with context when silent=false', () => {
      new AppError({
        code: AppErrorCodes.NOT_FOUND_USER,
        message: 'Test error message',
        context: { testKey: 'testValue' },
        privateContext: { secret: 'value' },
        silent: false,
      });

      expect(mockLogger.debug).toHaveBeenCalledWith('Test error message', {
        context: { testKey: 'testValue' },
        privateContext: { secret: 'value' },
      });
    });

    it('should NOT log when silent=true', () => {
      new AppError({
        code: AppErrorCodes.NOT_FOUND_EDITORIAL,
        message: 'Silent error',
        silent: true,
      });

      expect(mockLogger.debug).not.toHaveBeenCalled();
    });

    it('should handle errors with cause', () => {
      const originalError = new Error('Original error');
      originalError.cause = new Error('Root cause');

      const error = new AppError({
        code: AppErrorCodes.CONFLICT,
        message: 'Wrapped error',
        error: originalError,
        silent: true,
      });

      expect(error.code).toBe(AppErrorCodes.CONFLICT);
      expect(error.message).toBe('Wrapped error');
      expect(error.cause).toBe(originalError.cause);
    });

    it('should work without optional properties', () => {
      const error = new AppError({
        code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
        message: 'Simple error',
        silent: true,
      });

      expect(error.code).toBe(AppErrorCodes.BAD_REQUEST_INVALID_DATA);
      expect(error.message).toBe('Simple error');
      expect(error.context).toBeUndefined();
      expect(error.privateContext).toBeUndefined();
    });
  });

  describe('setLogger', () => {
    it('should allow setting custom logger', () => {
      const customLogger = new MockLogger();
      AppError.setLogger(customLogger);

      new AppError({
        code: AppErrorCodes.NOT_FOUND_BLOGPOST,
        message: 'Test with custom logger',
        silent: false,
      });

      expect(customLogger.debug).toHaveBeenCalledWith('Test with custom logger', {
        context: undefined,
        privateContext: undefined,
      });
    });

    it('should use the same logger for multiple AppError instances', () => {
      new AppError({
        code: AppErrorCodes.NOT_FOUND_BLOGPOST,
        message: 'First error',
        silent: false,
      });

      new AppError({
        code: AppErrorCodes.NOT_FOUND_USER,
        message: 'Second error',
        silent: false,
      });

      expect(mockLogger.debug).toHaveBeenCalledTimes(2);
      expect(mockLogger.debug).toHaveBeenNthCalledWith(1, 'First error', {
        context: undefined,
        privateContext: undefined,
      });
      expect(mockLogger.debug).toHaveBeenNthCalledWith(2, 'Second error', {
        context: undefined,
        privateContext: undefined,
      });
    });
  });

  describe('error serialization', () => {
    it('should be serializable to JSON', () => {
      const error = new AppError({
        code: AppErrorCodes.NOT_FOUND_TAG,
        message: 'Test JSON serialization',
        context: { userId: 123 },
        silent: true,
      });

      const serialized = JSON.stringify(error);
      const parsed = JSON.parse(serialized) as { message: string };

      expect(parsed.message).toBe('Test JSON serialization');
    });

    it('should maintain instanceof Error', () => {
      const error = new AppError({
        code: AppErrorCodes.NOT_FOUND_PICTURE,
        message: 'Test instanceof',
        silent: true,
      });

      expect(error instanceof Error).toBe(true);
      expect(error instanceof AppError).toBe(true);
    });
  });
});
