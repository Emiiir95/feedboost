import { inject, injectable } from 'inversify';

import { PictureInterface } from '@/domain/entities/picture/picture.entity.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { PictureRepositoryInterface } from '@/domain/interfaces/repositories/picture.repository.interface';

import { TYPES } from '@/configuration/di/types';

import { GetAllMediaUseCaseInterface } from './getAllMedia.useCase.interface';

@injectable()
export class GetAllMediaUseCase implements GetAllMediaUseCaseInterface {
  constructor(
    @inject(TYPES.PictureRepository) private pictureRepository: PictureRepositoryInterface,
    @inject(TYPES.Logger) private loggerService: LoggerInterface,
  ) {}

  async executeGetAllMedia(): Promise<PictureInterface[]> {
    this.loggerService.debug('Getting all media');

    const pictures = await this.pictureRepository.findAll({
      isPublicMedia: true,
    });

    return pictures;
  }
}
