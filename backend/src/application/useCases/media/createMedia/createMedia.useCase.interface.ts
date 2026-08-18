import { PictureInterface } from '@/domain/entities/picture/picture.entity.interface';

export interface ExecuteCreateMediaOptions {
  image: Buffer;
  mimeType: string;
  extension: string;
  options?: {
    transformImageToWebp?: boolean;
  };
}

export interface CreateMediaUseCaseInterface {
  executeCreateMedia(options: ExecuteCreateMediaOptions): Promise<PictureInterface>;
}
