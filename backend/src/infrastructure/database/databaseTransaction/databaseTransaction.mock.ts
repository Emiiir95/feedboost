import { QueryRunner } from 'typeorm';
import { vi, Mocked } from 'vitest';

import { DatabaseTransactionInterface } from '@/domain/interfaces/repositories/databaseTransaction.interface';

export const getDatabaseTransactionMock = (): Mocked<DatabaseTransactionInterface> => {
  const mockQueryRunner = {
    manager: {
      save: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    },
    connect: vi.fn().mockResolvedValue(undefined),
    startTransaction: vi.fn().mockResolvedValue(undefined),
    commitTransaction: vi.fn().mockResolvedValue(undefined),
    rollbackTransaction: vi.fn().mockResolvedValue(undefined),
    release: vi.fn().mockResolvedValue(undefined),
  } as unknown as QueryRunner;

  return {
    withTransaction: vi.fn().mockImplementation(<T>(callback: (queryRunner: QueryRunner) => Promise<T>) => {
      return callback(mockQueryRunner);
    }),
  };
};
