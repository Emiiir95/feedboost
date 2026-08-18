import { inject, injectable } from 'inversify';

import { BlogpostRepositoryInterface } from '@/domain/interfaces/repositories/blogpost.repository.interface';

import { TYPES } from '@/configuration/di/types';

import { ExecuteGetBlogpostsOptions, GetBlogpostsUseCaseInterface } from './getBlogposts.useCase.interface';

@injectable()
export class GetBlogpostsUseCase implements GetBlogpostsUseCaseInterface {
  constructor(
    @inject(TYPES.BlogpostRepository)
    private readonly blogpostRepository: BlogpostRepositoryInterface,
  ) {}

  async executeGetBlogposts(options: ExecuteGetBlogpostsOptions) {
    const { status, lang, limit, offset } = options;

    // totalCount ignores limit/offset so the client can compute total pages without over-fetching.
    const [blogposts, totalCount] = await Promise.all([
      this.blogpostRepository.findAll({ status, lang, limit, offset }),
      this.blogpostRepository.countFindAll({ status, lang }),
    ]);

    return { blogposts, totalCount };
  }
}
