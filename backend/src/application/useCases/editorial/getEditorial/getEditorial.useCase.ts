import { inject, injectable } from 'inversify';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { EditorialRepositoryInterface } from '@/domain/interfaces/repositories/editorial.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import { GetEditorialUseCaseInterface, GetEditorialUseCaseOptions } from './getEditorial.useCase.interface';

@injectable()
export class GetEditorialUseCase implements GetEditorialUseCaseInterface {
  constructor(
    @inject(TYPES.EditorialRepository)
    private editorialRepository: EditorialRepositoryInterface,
    @inject(TYPES.Logger) private loggerService: LoggerInterface,
  ) {}

  async execute(options: GetEditorialUseCaseOptions): Promise<EditorialInterface> {
    const editorial = await this.editorialRepository.findBy(options);
    if (!editorial) {
      throw new AppError({
        message: 'Editorial not found',
        code: AppErrorCodes.NOT_FOUND_EDITORIAL,
      });
    }
    this.loggerService.debug('Editorial found', {
      page: options.page,
      lang: options.lang,
    });
    return editorial;
  }
}
