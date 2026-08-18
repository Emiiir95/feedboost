import { BlogpostInterface, BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

export const BlogpostRepositoryErrorCodes = {
  BLOGPOST_SLUG_ALREADY_EXISTS: 'BLOGPOST_SLUG_ALREADY_EXISTS',
};

export interface BlogpostFindAllOptions {
  status?: BlogpostStatus[];
  lang?: string;
  limit?: number;
  offset?: number;
}

export interface BlogpostRepositoryInterface {
  findById(id: string): Promise<BlogpostInterface | null>;
  findByIdOrSlug(idOrSlug: string): Promise<BlogpostInterface | null>;
  findAll(options?: BlogpostFindAllOptions): Promise<BlogpostInterface[]>;
  countFindAll(options?: BlogpostFindAllOptions): Promise<number>;
  create(blogpost: BlogpostInterface): Promise<void>;
  updateOne(id: string, data: Partial<BlogpostInterface>): Promise<void>;
  deleteOne(id: string): Promise<void>;
}
