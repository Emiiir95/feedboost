/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, expect, it } from 'vitest';

import { AppErrorCodes } from '@/application/errors/app.error.interface';

import { ImageValidationUtil } from './imageValidation.util';

// todo: vérifier que les @ts-ignore sont nécessaires ou pas

describe('ImageValidationUtil', () => {
  describe('validateAndProcessImage', () => {
    it('should successfully process a valid image', async () => {
      // Arrange
      const imageBuffer = Buffer.from('fake image data');
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const imageFile = new File([imageBuffer], 'test-image.jpg', { type: 'image/jpeg' });

      // Act
      const result = await ImageValidationUtil.validateAndProcessImage(imageFile);

      // Assert
      expect(result).toMatchObject({
        buffer: expect.any(Buffer),
        mimeType: 'image/jpeg',
        extension: 'jpg',
        originalName: 'test-image.jpg',
        size: imageBuffer.length,
      });
    });

    it('should throw error when no file is provided and required is true', async () => {
      // Act & Assert
      await expect(ImageValidationUtil.validateAndProcessImage(undefined, { required: true })).rejects.toThrow(
        expect.objectContaining({
          code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
          message: 'Image file is required',
        }),
      );
    });

    it('should throw error when no file is provided and required is false', async () => {
      // Act & Assert
      await expect(ImageValidationUtil.validateAndProcessImage(undefined, { required: false })).rejects.toThrow(
        expect.objectContaining({
          code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
          message: 'No image file provided',
        }),
      );
    });

    it('should throw error for invalid file type', async () => {
      // Arrange
      const textBuffer = Buffer.from('fake text data');
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const textFile = new File([textBuffer], 'test.txt', { type: 'text/plain' });

      // Act & Assert
      await expect(ImageValidationUtil.validateAndProcessImage(textFile)).rejects.toThrow(
        expect.objectContaining({
          code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
          message: expect.stringContaining('Only the following image types are allowed'),
        }),
      );
    });

    it('should throw error for file too large', async () => {
      // Arrange
      const largeBuffer = Buffer.alloc(11 * 1024 * 1024); // 11MB
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const largeFile = new File([largeBuffer], 'large-image.jpg', { type: 'image/jpeg' });

      // Act & Assert
      await expect(ImageValidationUtil.validateAndProcessImage(largeFile, { maxSizeInMB: 10 })).rejects.toThrow(
        expect.objectContaining({
          code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
          message: 'File size must be less than 10MB',
        }),
      );
    });

    it('should accept custom allowed types', async () => {
      // Arrange
      const imageBuffer = Buffer.from('fake image data');
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const webpFile = new File([imageBuffer], 'test.webp', { type: 'image/webp' });

      // Act
      const result = await ImageValidationUtil.validateAndProcessImage(webpFile, {
        allowedTypes: ['image/webp'],
      });

      // Assert
      expect(result.mimeType).toBe('image/webp');
      expect(result.extension).toBe('webp');
    });

    it('should respect custom max size', async () => {
      // Arrange
      const smallBuffer = Buffer.alloc(2 * 1024 * 1024); // 2MB
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const smallFile = new File([smallBuffer], 'small-image.jpg', { type: 'image/jpeg' });

      // Act & Assert - Should pass with 5MB limit
      await expect(ImageValidationUtil.validateAndProcessImage(smallFile, { maxSizeInMB: 5 })).resolves.toBeDefined();

      // Should fail with 1MB limit
      await expect(ImageValidationUtil.validateAndProcessImage(smallFile, { maxSizeInMB: 1 })).rejects.toThrow();
    });
  });

  describe('extractExtension', () => {
    it('should extract extension from filename', () => {
      // Act & Assert
      expect(ImageValidationUtil.extractExtension('test.jpg', 'image/jpeg')).toBe('jpg');
      expect(ImageValidationUtil.extractExtension('test.PNG', 'image/png')).toBe('png');
      expect(ImageValidationUtil.extractExtension('test.gif', 'image/gif')).toBe('gif');
    });

    it('should fallback to mime type when no extension in filename', () => {
      // Act & Assert
      expect(ImageValidationUtil.extractExtension('test', 'image/jpeg')).toBe('jpg');
      expect(ImageValidationUtil.extractExtension('test', 'image/png')).toBe('png');
      expect(ImageValidationUtil.extractExtension('test', 'image/webp')).toBe('webp');
    });

    it('should fallback to jpg for unknown mime types', () => {
      // Act & Assert
      expect(ImageValidationUtil.extractExtension('test', 'image/unknown')).toBe('jpg');
    });

    it('should handle files without extension but with dots', () => {
      // Act & Assert
      expect(ImageValidationUtil.extractExtension('test.file.name', 'image/jpeg')).toBe('name');
      expect(ImageValidationUtil.extractExtension('test.', 'image/jpeg')).toBe('jpg');
    });

    it('should handle files with very long extensions', () => {
      // Act & Assert - Extensions longer than 4 chars should fallback to mime type
      expect(ImageValidationUtil.extractExtension('test.verylongext', 'image/jpeg')).toBe('jpg');
    });
  });

  describe('isValidImageType', () => {
    it('should validate image types correctly', () => {
      // Arrange
      const jpegFile = new File([], 'test.jpg', { type: 'image/jpeg' });
      const pngFile = new File([], 'test.png', { type: 'image/png' });
      const textFile = new File([], 'test.txt', { type: 'text/plain' });

      // Act & Assert
      expect(ImageValidationUtil.isValidImageType(jpegFile)).toBe(true);
      expect(ImageValidationUtil.isValidImageType(pngFile)).toBe(true);
      expect(ImageValidationUtil.isValidImageType(textFile)).toBe(false);
    });

    it('should respect custom allowed types', () => {
      // Arrange
      const webpFile = new File([], 'test.webp', { type: 'image/webp' });
      const jpegFile = new File([], 'test.jpg', { type: 'image/jpeg' });

      // Act & Assert
      expect(ImageValidationUtil.isValidImageType(webpFile, ['image/webp'])).toBe(true);
      expect(ImageValidationUtil.isValidImageType(jpegFile, ['image/webp'])).toBe(false);
    });

    it('should require exact mime type match', () => {
      // Arrange
      const svgFile = new File([], 'test.svg', { type: 'image/svg+xml' });

      // Act & Assert - Should not match just 'image/' prefix
      expect(ImageValidationUtil.isValidImageType(svgFile, ['image/jpeg', 'image/png'])).toBe(false);
      expect(ImageValidationUtil.isValidImageType(svgFile, ['image/svg+xml'])).toBe(true);
    });
  });

  describe('isValidImageSize', () => {
    it('should validate image sizes correctly', () => {
      // Arrange
      const smallBuffer = Buffer.alloc(1024); // 1KB
      const largeBuffer = Buffer.alloc(11 * 1024 * 1024); // 11MB

      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const smallFile = new File([smallBuffer], 'small.jpg', { type: 'image/jpeg' });
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const largeFile = new File([largeBuffer], 'large.jpg', { type: 'image/jpeg' });

      // Act & Assert
      expect(ImageValidationUtil.isValidImageSize(smallFile, 10)).toBe(true);
      expect(ImageValidationUtil.isValidImageSize(largeFile, 10)).toBe(false);
    });

    it('should use default max size when not specified', () => {
      // Arrange
      const buffer = Buffer.alloc(5 * 1024 * 1024); // 5MB
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const file = new File([buffer], 'test.jpg', { type: 'image/jpeg' });

      // Act & Assert
      expect(ImageValidationUtil.isValidImageSize(file)).toBe(true);
    });
  });
});
