import { inject, injectable } from 'inversify';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { ObjectStorageInterface } from '@/domain/interfaces/adapters/objectStorage.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { PictureRepositoryInterface } from '@/domain/interfaces/repositories/picture.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import { DeleteMediaUseCaseInterface } from './deleteMedia.useCase.interface';

@injectable()
export class DeleteMediaUseCase implements DeleteMediaUseCaseInterface {
  constructor(
    @inject(TYPES.PictureRepository) private pictureRepository: PictureRepositoryInterface,
    @inject(TYPES.ObjectStorage) private objectStorage: ObjectStorageInterface,
    @inject(TYPES.Logger) private loggerService: LoggerInterface,
  ) {}

  async executeDeleteMedia(id: string): Promise<void> {
    this.loggerService.debug('Deleting media', { id });

    const picture = await this.pictureRepository.findById(id);
    if (!picture) {
      throw new AppError({
        message: 'Picture not found',
        code: AppErrorCodes.NOT_FOUND_PICTURE,
      });
    }

    await this.objectStorage.deleteMediaImage({ filename: picture.filename });
    await this.pictureRepository.delete(id);
  }
}
