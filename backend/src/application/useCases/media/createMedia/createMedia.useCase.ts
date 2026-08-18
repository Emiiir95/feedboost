import { inject, injectable } from 'inversify';
import sharp from 'sharp';
import { v4 } from 'uuid';

import { PictureInterface } from '@/domain/entities/picture/picture.entity.interface';
import { ObjectStorageInterface } from '@/domain/interfaces/adapters/objectStorage.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { PictureRepositoryInterface } from '@/domain/interfaces/repositories/picture.repository.interface';

import { TYPES } from '@/configuration/di/types';

import { CreateMediaUseCaseInterface, ExecuteCreateMediaOptions } from './createMedia.useCase.interface';
import { isMimeTypeImage } from './createMedia.useCase.utils';

// Shared Cloud Run container: bound libvips (no op cache, single thread) so image work can't monopolize RAM/CPU.
sharp.cache(false);
sharp.concurrency(1);

@injectable()
export class CreateMediaUseCase implements CreateMediaUseCaseInterface {
  constructor(
    @inject(TYPES.PictureRepository) private pictureRepository: PictureRepositoryInterface,
    @inject(TYPES.ObjectStorage) private objectStorage: ObjectStorageInterface,
    @inject(TYPES.Logger) private loggerService: LoggerInterface,
  ) {}

  async executeCreateMedia({
    image,
    mimeType,
    extension,
    options,
  }: ExecuteCreateMediaOptions): Promise<PictureInterface> {
    this.loggerService.debug('Creating media', {
      mimeType,
      extension,
    });

    if (isMimeTypeImage(mimeType) && options?.transformImageToWebp) {
      try {
        const webpBuffer = await sharp(image)
          .resize({
            width: 1080,
            height: undefined,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({
            quality: image.length > 500000 ? 65 : 90,
            effort: 6,
          })
          .toBuffer();

        image = webpBuffer;
        mimeType = 'image/webp';
        extension = 'webp';
      } catch (error) {
        this.loggerService.error('Error transforming image to WebP', {
          error,
        });
      }
    }

    // Upload image to object storage
    const uploadResult = await this.objectStorage.saveMediaImage({
      image,
      mimeType,
      extension,
    });

    // Create picture entity
    const picture: Omit<PictureInterface, 'createdAt'> = {
      id: v4(),
      url: uploadResult.url,
      filename: uploadResult.filename,
      mimeType,
      isPublicMedia: true,
    };

    // Save to database
    await this.pictureRepository.create(picture);

    // Return complete picture with createdAt
    const completePicture: PictureInterface = {
      ...picture,
      createdAt: new Date(),
    };

    this.loggerService.debug('Media created successfully', {
      pictureId: completePicture.id,
      url: completePicture.url,
    });

    return completePicture;
  }
}
