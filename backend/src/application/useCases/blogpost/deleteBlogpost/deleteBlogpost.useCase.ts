import { inject, injectable } from 'inversify';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { BlogpostRepositoryInterface } from '@/domain/interfaces/repositories/blogpost.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import {
  DeleteBlogpostUseCaseInterface,
  DeleteBlogpostUseCaseParamsInterface,
} from './deleteBlogpost.useCase.interface';

@injectable()
export class DeleteBlogpostUseCase implements DeleteBlogpostUseCaseInterface {
  constructor(
    @inject(TYPES.BlogpostRepository)
    private blogpostRepository: BlogpostRepositoryInterface,
    @inject(TYPES.Logger) private loggerService: LoggerInterface,
  ) {}

  async executeDeleteBlogpost(params: DeleteBlogpostUseCaseParamsInterface): Promise<void> {
    const { blogpostId } = params;

    const blogpost = await this.blogpostRepository.findById(blogpostId);
    if (!blogpost) {
      throw new AppError({
        message: 'Blogpost not found',
        code: AppErrorCodes.NOT_FOUND_BLOGPOST,
      });
    }

    await this.blogpostRepository.deleteOne(blogpostId);

    this.loggerService.debug('Blogpost deleted', { blogpostId });
  }
}
