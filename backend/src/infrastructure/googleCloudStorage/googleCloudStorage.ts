import { Storage } from '@google-cloud/storage';
import { injectable } from 'inversify';
import { v4 } from 'uuid';

import {
  DeleteImageOptions,
  DownloadImageOptions,
  DownloadImageResultInterface,
  GoogleCloudStorageInterface,
  UploadImageOptions,
  UploadImageResultInterface,
} from './googleCloudStorage.interface';

@injectable()
export class GoogleCloudStorage implements GoogleCloudStorageInterface {
  private storage: Storage;

  constructor() {
    this.storage = new Storage();
  }

  private getFilePath(filename: string, folder?: string): string {
    if (folder) {
      return `${folder}/${filename}`;
    }
    return filename;
  }

  async uploadImage(options: UploadImageOptions): Promise<UploadImageResultInterface> {
    const { buffer, extension, mimeType, folder, bucket, customFilename } = options;

    // Use custom filename if provided, otherwise generate a unique one
    const filename = customFilename ?? `${v4()}.${extension}`;
    const filePath = this.getFilePath(filename, folder);

    const bucketInstance = this.storage.bucket(bucket);
    const file = bucketInstance.file(filePath);

    try {
      // Upload du fichier
      await file.save(buffer, {
        metadata: {
          contentType: mimeType,
          cacheControl: 'public, max-age=31536000', // Cache d'1 an
        },
      });

      const publicUrl = `https://storage.googleapis.com/${bucket}/${filePath}`;

      return {
        url: publicUrl,
        filename,
        size: buffer.length,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to upload image to Google Cloud Storage: ${errorMessage}`);
    }
  }

  async downloadImage(options: DownloadImageOptions): Promise<DownloadImageResultInterface> {
    const { filename, folder, bucket } = options;

    const filePath = this.getFilePath(filename, folder);

    const bucketInstance = this.storage.bucket(bucket);
    const file = bucketInstance.file(filePath);

    const [buffer] = await file.download();

    return {
      buffer,
    };
  }

  async deleteImage(options: DeleteImageOptions): Promise<void> {
    const { filename, folder, bucket } = options;

    const filePath = this.getFilePath(filename, folder);

    const bucketInstance = this.storage.bucket(bucket);
    const file = bucketInstance.file(filePath);

    await file.delete();
  }
}
