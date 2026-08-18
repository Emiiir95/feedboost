import { QueryRunner } from 'typeorm';

export interface DatabaseTransactionInterface {
  withTransaction<T>(callback: (queryRunner: QueryRunner) => Promise<T>): Promise<T>;
}
