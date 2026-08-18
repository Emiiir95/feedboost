import { inject, injectable } from 'inversify';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { BlogpostInterface } from '@/domain/entities/blogpost/blogpost.entity.interface';
import {
  BlogpostRepositoryErrorCodes,
  BlogpostRepositoryInterface,
  type BlogpostFindAllOptions,
} from '@/domain/interfaces/repositories/blogpost.repository.interface';
import { ClientDatabaseInterface } from '@/infrastructure/database/clientDatabase/clientDatabase.interface';

import { TYPES } from '@/configuration/di/types';
import { isDatabaseUniqueConstraintError } from '@/infrastructure/database/errors/errors.helper';
import { BlogpostSchema } from '@/infrastructure/database/schema/blogpost.schema';
import { removeUndefinedKeys } from '@/infrastructure/utils/object.utils';
import { isUuid } from '@/infrastructure/utils/validation.utils';

const BLOGPOST_SLUG_CONSTRAINT_PREFIX = 'uq__blogpost-slug';

@injectable()
export class BlogpostRepository implements BlogpostRepositoryInterface {
  private repository: Repository<BlogpostInterface>;

  constructor(@inject(TYPES.ClientDatabase) clientDatabase: ClientDatabaseInterface) {
    this.repository = clientDatabase.getDataSource().getRepository(BlogpostSchema);
  }

  async findById(id: string): Promise<BlogpostInterface | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByIdOrSlug(idOrSlug: string): Promise<BlogpostInterface | null> {
    if (isUuid(idOrSlug)) {
      return this.findById(idOrSlug);
    }
    return this.repository.findOne({ where: { slug: idOrSlug } });
  }

  // Filters only (no sort/pagination) so findAll and countFindAll share one source of truth.
  private buildFindAllQuery(options?: BlogpostFindAllOptions): SelectQueryBuilder<BlogpostInterface> {
    const { status, lang } = options || {};

    const query = this.repository.createQueryBuilder('blogpost');

    if (status && status.length > 0) {
      query.andWhere('blogpost.status IN (:...status)', { status });
    }

    if (lang) {
      query.andWhere('blogpost.lang ILIKE :lang', { lang });
    }

    return query;
  }

  async findAll(options?: BlogpostFindAllOptions): Promise<BlogpostInterface[]> {
    const { limit, offset } = options || {};

    const query = this.buildFindAllQuery(options);

    query.orderBy('blogpost.createdAt', 'DESC');

    if (limit) {
      query.take(limit);
    }

    if (offset) {
      query.skip(offset);
    }

    return query.getMany();
  }

  // Total ignoring limit/offset — never getManyAndCount (that counts after pagination).
  async countFindAll(options?: BlogpostFindAllOptions): Promise<number> {
    return this.buildFindAllQuery(options).getCount();
  }

  async create(blogpost: BlogpostInterface): Promise<void> {
    try {
      await this.repository.save(blogpost);
    } catch (error) {
      if (isDatabaseUniqueConstraintError(error, BLOGPOST_SLUG_CONSTRAINT_PREFIX)) {
        throw BlogpostRepositoryErrorCodes.BLOGPOST_SLUG_ALREADY_EXISTS;
      }
      throw error;
    }
  }

  async updateOne(id: string, data: Partial<BlogpostInterface>): Promise<void> {
    const validValues = removeUndefinedKeys(data);

    try {
      await this.repository.update(id, validValues);
    } catch (error) {
      if (isDatabaseUniqueConstraintError(error, BLOGPOST_SLUG_CONSTRAINT_PREFIX)) {
        throw BlogpostRepositoryErrorCodes.BLOGPOST_SLUG_ALREADY_EXISTS;
      }
      throw error;
    }
  }

  async deleteOne(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
