import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';

export interface EditorialFindByOptions {
  lang: string;
  page: string;
}

export interface EditorialInsertOrUpdateOptions {
  page: string;
  lang: string;
  keys: Record<string, string | string[] | null>;
}

export interface EditorialRepositoryInterface {
  findBy(options: EditorialFindByOptions): Promise<EditorialInterface | null>;
  insertOrUpdate(options: EditorialInsertOrUpdateOptions): Promise<void>;
}
