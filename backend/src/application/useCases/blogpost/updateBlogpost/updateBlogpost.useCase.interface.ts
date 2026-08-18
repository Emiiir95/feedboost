import { BlogpostInterface } from '@/domain/entities/blogpost/blogpost.entity.interface';

export interface ExecuteUpdateBlogpostOptions {
  blogpostId: string;
  blogpostData: Partial<Omit<BlogpostInterface, 'id' | 'createdAt' | 'updatedAt'>>;
}

export interface UpdateBlogpostUseCaseInterface {
  executeUpdateBlogpost(params: ExecuteUpdateBlogpostOptions): Promise<void>;
}
