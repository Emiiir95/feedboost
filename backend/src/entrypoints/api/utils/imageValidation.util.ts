import { AppErrorCodes } from '@/application/errors/app.error.interface';

import { AppError } from '@/application/errors/app.error';

export interface ImageValidationOptions {
  maxSizeInMB?: number;
  allowedTypes?: string[];
  required?: boolean;
}

export interface ProcessedImageInterface {
  buffer: Buffer;
  mimeType: string;
  extension: string;
  originalName: string;
  size: number;
}

export interface CustomFileInterface {
  type: string;
  name: string;
  size: number;
  arrayBuffer: () => Promise<ArrayBuffer>;
}

export class ImageValidationUtil {
  private static readonly DEFAULT_MAX_SIZE_MB = 10;
  private static readonly DEFAULT_ALLOWED_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/heic',
    'image/avif',
  ];

  /**
   * Validates and processes an image file
   */
  static async validateAndProcessImage(
    file: CustomFileInterface | undefined,
    options: ImageValidationOptions = {},
  ): Promise<ProcessedImageInterface> {
    const {
      maxSizeInMB = ImageValidationUtil.DEFAULT_MAX_SIZE_MB,
      allowedTypes = ImageValidationUtil.DEFAULT_ALLOWED_TYPES,
      required = true,
    } = options;

    // Check if file is provided
    if (!file) {
      if (required) {
        throw new AppError({
          code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
          message: 'Image file is required',
        });
      }
      throw new AppError({
        code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
        message: 'No image file provided',
      });
    }

    // Validate file type
    if (!ImageValidationUtil.isValidImageType(file, allowedTypes)) {
      const allowedTypesString = allowedTypes.join(', ');
      throw new AppError({
        code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
        message: `Only the following image types are allowed: ${allowedTypesString}`,
      });
    }

    // Validate file size
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      throw new AppError({
        code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
        message: `File size must be less than ${maxSizeInMB}MB`,
      });
    }

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Extract extension from filename or mime type
    const extension = ImageValidationUtil.extractExtension(file.name, file.type);

    return {
      buffer,
      mimeType: file.type,
      extension,
      originalName: file.name,
      size: file.size,
    };
  }

  /**
   * Extracts file extension from filename or mime type
   */
  static extractExtension(filename: string, mimeType: string): string {
    // Try to get extension from filename
    const parts = filename.split('.');
    if (parts.length > 1) {
      const filenameExtension = parts.pop()?.toLowerCase();
      if (filenameExtension && filenameExtension.length <= 4 && filenameExtension.length > 0) {
        return filenameExtension;
      }
    }

    // Fallback to mime type
    const mimeExtensionMap: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'image/svg+xml': 'svg',
      'image/heic': 'heic',
      'image/avif': 'avif',
    };

    return mimeExtensionMap[mimeType] || 'jpg';
  }

  /**
   * Quick validation for image type only
   */
  static isValidImageType(
    file: CustomFileInterface,
    allowedTypes: string[] = ImageValidationUtil.DEFAULT_ALLOWED_TYPES,
  ): boolean {
    return allowedTypes.some((type) => file.type === type);
  }

  /**
   * Quick validation for image size only
   */
  static isValidImageSize(file: File, maxSizeInMB: number = ImageValidationUtil.DEFAULT_MAX_SIZE_MB): boolean {
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    return file.size <= maxSizeInBytes;
  }
}
