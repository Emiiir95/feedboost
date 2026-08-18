import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';

export interface GetEditorialUseCaseOptions {
  page: string;
  lang: string;
}

export interface GetEditorialUseCaseInterface {
  execute(options: GetEditorialUseCaseOptions): Promise<EditorialInterface>;
}
