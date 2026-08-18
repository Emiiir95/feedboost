import { inject, injectable } from 'inversify';

import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';
import {
  ObjectStorageInterface,
  SaveMediaImageOptions,
  SaveImageResultInterface,
  DeleteMediaImageOptions,
} from '@/domain/interfaces/adapters/objectStorage.interface';
import { GoogleCloudStorageInterface } from '@/infrastructure/googleCloudStorage/googleCloudStorage.interface';

import { TYPES } from '@/configuration/di/types';

@injectable()
export class ObjectStorage implements ObjectStorageInterface {
  constructor(
    @inject(TYPES.GoogleCloudStorage) private googleCloudStorage: GoogleCloudStorageInterface,
    @inject(TYPES.EnvConfig) private envConfig: EnvConfigInterface,
  ) {}

  async saveMediaImage({ extension, mimeType, image }: SaveMediaImageOptions): Promise<SaveImageResultInterface> {
    return this.googleCloudStorage.uploadImage({
      buffer: image,
      extension,
      mimeType,
      folder: 'media',
      bucket: this.envConfig.googleCloudStorageMediaBucketName,
    });
  }

  async deleteMediaImage({ filename }: DeleteMediaImageOptions): Promise<void> {
    await this.googleCloudStorage.deleteImage({
      filename,
      bucket: this.envConfig.googleCloudStorageMediaBucketName,
      folder: 'media',
    });
  }
}
