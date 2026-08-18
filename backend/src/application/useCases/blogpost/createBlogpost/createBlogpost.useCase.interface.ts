import { BlogpostInterface } from '@/domain/entities/blogpost/blogpost.entity.interface';

export interface ExecuteCreateBlogpostOptions {
  blogpostData: Omit<BlogpostInterface, 'id' | 'createdAt' | 'updatedAt'>;
}

export interface CreateBlogpostUseCaseInterface {
  executeCreateBlogpost(params: ExecuteCreateBlogpostOptions): Promise<string>;
}
