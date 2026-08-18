import { BlogpostInterface } from '@/domain/entities/blogpost/blogpost.entity.interface';

export interface GetBlogpostUseCaseInterface {
  execute(idOrSlug: string): Promise<BlogpostInterface>;
}
