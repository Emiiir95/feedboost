/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GoogleCloudStorage } from './googleCloudStorage';

// Mock @google-cloud/storage - Use a constructor function for proper behavior in Vitest 4
vi.mock('@google-cloud/storage', () => {
  const MockStorage = vi.fn().mockImplementation(function (this: Record<string, unknown>) {
    this.bucket = vi.fn().mockImplementation(() => ({
      upload: vi.fn(),
      file: vi.fn().mockImplementation(() => ({
        download: vi.fn().mockResolvedValue(Buffer.from('fake image data')),
        save: vi.fn().mockResolvedValue(undefined),
        getSignedUrl: vi.fn().mockResolvedValue(['https://test-signed-url.com/test-file.jpg']),
        delete: vi.fn().mockResolvedValue(undefined),
      })),
    }));
  });

  return { Storage: MockStorage };
});

describe('GoogleCloudStorage', () => {
  const googleCloudStorage = new GoogleCloudStorage();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('uploadImage', () => {
    it('should upload an image successfully', async () => {
      const imageBuffer = Buffer.from('fake image data');
      const options = {
        buffer: imageBuffer,
        extension: 'jpg',
        mimeType: 'image/jpeg',
        folder: 'articles',
        bucket: 'test_bucket_name',
      };

      const result = await googleCloudStorage.uploadImage(options);

      expect(result).toEqual({
        url: expect.any(String),
        filename: expect.any(String),
        size: expect.any(Number),
      });
    });

    it('should upload an image without folder', async () => {
      const imageBuffer = Buffer.from('fake image data');
      const options = {
        buffer: imageBuffer,
        extension: 'jpg',
        mimeType: 'image/jpeg',
        bucket: 'test_bucket_name',
      };

      const result = await googleCloudStorage.uploadImage(options);

      expect(result).toBeDefined();
      expect(result.url).toContain('.jpg');
      expect(result.filename).toBeDefined();
      expect(result.size).toBeGreaterThan(0);
    });
  });

  describe('downloadImage', () => {
    it('should download an image successfully', async () => {
      const options = {
        filename: 'test-file.jpg',
        bucket: 'test_bucket_name',
      };

      const result = await googleCloudStorage.downloadImage(options);

      expect(result).toBeDefined();
      expect(result.buffer).toBeDefined();
    });
  });

  describe('deleteImage', () => {
    it('should delete an image successfully', async () => {
      const options = {
        filename: 'test-file.jpg',
        bucket: 'test_bucket_name',
      };

      await googleCloudStorage.deleteImage(options);
    });
  });
});
