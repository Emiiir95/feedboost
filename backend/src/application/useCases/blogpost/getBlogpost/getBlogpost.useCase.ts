import { inject, injectable } from 'inversify';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { BlogpostRepositoryInterface } from '@/domain/interfaces/repositories/blogpost.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import { GetBlogpostUseCaseInterface } from './getBlogpost.useCase.interface';

@injectable()
export class GetBlogpostUseCase implements GetBlogpostUseCaseInterface {
  constructor(
    @inject(TYPES.BlogpostRepository)
    private readonly blogpostRepository: BlogpostRepositoryInterface,
  ) {}

  async execute(idOrSlug: string) {
    const blogpost = await this.blogpostRepository.findByIdOrSlug(idOrSlug);
    if (!blogpost) {
      throw new AppError({
        message: 'Actualité non trouvée',
        code: AppErrorCodes.NOT_FOUND_BLOGPOST,
      });
    }

    return blogpost;
  }
}
