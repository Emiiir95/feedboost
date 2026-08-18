import { inject, injectable } from 'inversify';
import { QueryRunner } from 'typeorm';

import { DatabaseTransactionInterface } from '@/domain/interfaces/repositories/databaseTransaction.interface';
import { ClientDatabaseInterface } from '@/infrastructure/database/clientDatabase/clientDatabase.interface';

import { TYPES } from '@/configuration/di/types';

@injectable()
export class DatabaseTransaction implements DatabaseTransactionInterface {
  constructor(@inject(TYPES.ClientDatabase) private clientDatabase: ClientDatabaseInterface) {}

  async withTransaction<T>(callback: (queryRunner: QueryRunner) => Promise<T>): Promise<T> {
    const queryRunner = this.clientDatabase.getDataSource().createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const result = await callback(queryRunner);
      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
