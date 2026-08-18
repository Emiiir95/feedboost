import { BlogpostInterface, BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

export interface ExecuteGetBlogpostsOptions {
  status?: BlogpostStatus[];
  lang?: string;
  limit?: number;
  offset?: number;
}

export interface ExecuteGetBlogpostsResultInterface {
  blogposts: BlogpostInterface[];
  totalCount: number;
}

export interface GetBlogpostsUseCaseInterface {
  executeGetBlogposts: (options: ExecuteGetBlogpostsOptions) => Promise<ExecuteGetBlogpostsResultInterface>;
}
