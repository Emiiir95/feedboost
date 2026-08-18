import { inject, injectable } from 'inversify';
import { Repository } from 'typeorm';

import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';
import {
  EditorialFindByOptions,
  EditorialInsertOrUpdateOptions,
  EditorialRepositoryInterface,
} from '@/domain/interfaces/repositories/editorial.repository.interface';
import { ClientDatabaseInterface } from '@/infrastructure/database/clientDatabase/clientDatabase.interface';

import { TYPES } from '@/configuration/di/types';
import { EditorialSchema } from '@/infrastructure/database/schema/editorial.schema';
import { arrayToPostgresArray, isPostgresArray, postgresArrayToArray } from '@/infrastructure/utils/postgres.utils';

@injectable()
export class EditorialRepository implements EditorialRepositoryInterface {
  private repository: Repository<EditorialInterface>;

  constructor(@inject(TYPES.ClientDatabase) clientDatabase: ClientDatabaseInterface) {
    this.repository = clientDatabase.getDataSource().getRepository(EditorialSchema);
  }

  async findBy(options: EditorialFindByOptions): Promise<EditorialInterface | null> {
    const result = await this.repository.findOne({
      where: {
        lang: options.lang ?? undefined,
        page: options.page,
      },
    });

    if (!result) {
      return null;
    }

    // TODO je pense qu'on peut utiliser un transformer ou autre
    Object.keys(result.keys).forEach((key) => {
      const value = result.keys[key];
      if (isPostgresArray(value as string)) {
        result.keys[key] = postgresArrayToArray(value as string);
      }
    });

    return result;
  }

  async insertOrUpdate(options: EditorialInsertOrUpdateOptions): Promise<void> {
    const { page, lang } = options;

    const processedKeys = options.keys;

    Object.keys(processedKeys).forEach((key) => {
      const value = processedKeys[key];
      if (Array.isArray(value)) {
        processedKeys[key] = arrayToPostgresArray(value);
      }
    });

    const values = {
      keys: processedKeys,
      lang,
      page,
      updatedAt: new Date(),
    };

    await this.repository.upsert(values, {
      conflictPaths: ['lang', 'page'],
    });
  }
}
