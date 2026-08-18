/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { inject, injectable } from 'inversify';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import {
  BlogpostRepositoryErrorCodes,
  BlogpostRepositoryInterface,
} from '@/domain/interfaces/repositories/blogpost.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import { ExecuteUpdateBlogpostOptions, UpdateBlogpostUseCaseInterface } from './updateBlogpost.useCase.interface';

@injectable()
export class UpdateBlogpostUseCase implements UpdateBlogpostUseCaseInterface {
  constructor(
    @inject(TYPES.BlogpostRepository) private blogpostRepository: BlogpostRepositoryInterface,
    @inject(TYPES.Logger) private loggerService: LoggerInterface,
  ) {}

  async executeUpdateBlogpost(params: ExecuteUpdateBlogpostOptions): Promise<void> {
    const blogpost = await this.blogpostRepository.findById(params.blogpostId);
    if (!blogpost) {
      throw new AppError({
        message: 'Actualité non trouvée',
        code: AppErrorCodes.NOT_FOUND_BLOGPOST,
      });
    }

    const { blogpostData } = params;

    try {
      await this.blogpostRepository.updateOne(params.blogpostId, blogpostData);
    } catch (error) {
      if (error === BlogpostRepositoryErrorCodes.BLOGPOST_SLUG_ALREADY_EXISTS) {
        throw new AppError({
          code: AppErrorCodes.CONFLICT_BLOGPOST_SLUG_EXISTS,
          message: 'Blogpost slug already exists',
        });
      }

      throw new AppError({
        code: AppErrorCodes.INTERNAL_SERVER_ERROR_BLOGPOST_UPDATE,
        message: 'Failed to update blogpost',
        privateContext: {
          blogpostId: params.blogpostId,
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }

    this.loggerService.debug('Blogpost updated', { blogpostId: params.blogpostId });
  }
}
