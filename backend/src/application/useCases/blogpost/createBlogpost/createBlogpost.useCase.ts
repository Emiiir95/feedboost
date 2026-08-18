import { inject, injectable } from 'inversify';
import { v4 as uuidv4 } from 'uuid';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { BlogpostInterface } from '@/domain/entities/blogpost/blogpost.entity.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import {
  BlogpostRepositoryErrorCodes,
  BlogpostRepositoryInterface,
} from '@/domain/interfaces/repositories/blogpost.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import { CreateBlogpostUseCaseInterface, ExecuteCreateBlogpostOptions } from './createBlogpost.useCase.interface';

@injectable()
export class CreateBlogpostUseCase implements CreateBlogpostUseCaseInterface {
  constructor(
    @inject(TYPES.BlogpostRepository) private blogpostRepository: BlogpostRepositoryInterface,
    @inject(TYPES.Logger) private loggerService: LoggerInterface,
  ) {}

  async executeCreateBlogpost(params: ExecuteCreateBlogpostOptions): Promise<string> {
    const now = new Date();
    const id = uuidv4();
    const { blogpostData } = params;

    const blogpost: BlogpostInterface = {
      id,
      ...blogpostData,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await this.blogpostRepository.create(blogpost);
    } catch (error) {
      if (error === BlogpostRepositoryErrorCodes.BLOGPOST_SLUG_ALREADY_EXISTS) {
        throw new AppError({
          code: AppErrorCodes.CONFLICT_BLOGPOST_SLUG_EXISTS,
          message: 'Blogpost slug already exists',
        });
      }

      throw new AppError({
        code: AppErrorCodes.INTERNAL_SERVER_ERROR_BLOGPOST_CREATE,
        message: 'Failed to create blogpost',
        privateContext: {
          blogpostId: id,
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }

    this.loggerService.debug('Blogpost created', { blogpostId: id });
    return id;
  }
}
