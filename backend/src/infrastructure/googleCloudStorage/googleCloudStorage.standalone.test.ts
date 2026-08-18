/**
 * GoogleCloudStorage - Standalone & Multi-Bucket Tests
 *
 * Ces tests démontrent que GoogleCloudStorage est réutilisable
 * sans dépendance au projet et supporte naturellement le multi-bucket.
 */

import { describe, expect, it, vi, beforeEach } from 'vitest';

import { GoogleCloudStorage } from './googleCloudStorage';

// Mock @google-cloud/storage - Use a constructor function for proper behavior in Vitest 4
vi.mock('@google-cloud/storage', () => {
  const MockStorage = vi.fn().mockImplementation(function (this: Record<string, unknown>) {
    this.bucket = vi.fn().mockImplementation((bucketName: string) => ({
      file: vi.fn().mockImplementation((filePath: string) => ({
        save: vi.fn().mockResolvedValue(undefined),
        download: vi.fn().mockResolvedValue([Buffer.from('test data')]),
        delete: vi.fn().mockResolvedValue(undefined),
        // Store bucket and file info for verification
        _bucketName: bucketName,
        _filePath: filePath,
      })),
      _bucketName: bucketName,
    }));
  });

  return { Storage: MockStorage };
});

describe('GoogleCloudStorage - Standalone Usage', () => {
  let storage: GoogleCloudStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    // ✅ Instanciation standalone sans DI
    storage = new GoogleCloudStorage();
  });

  describe('Standalone Instantiation', () => {
    it('should instantiate without dependency injection', () => {
      expect(storage).toBeDefined();
      expect(storage).toBeInstanceOf(GoogleCloudStorage);
    });

    it('should work without any configuration', () => {
      // Module autonome : aucune config requise au constructeur
      expect(() => new GoogleCloudStorage()).not.toThrow();
    });
  });

  describe('Multi-Bucket Support', () => {
    const testBuffer = Buffer.from('test image data');

    it('should upload to different buckets using the same instance', async () => {
      // ✅ Une seule instance peut gérer plusieurs buckets
      const resultAHI = await storage.uploadImage({
        bucket: 'ahi-bucket',
        buffer: testBuffer,
        extension: 'jpg',
        mimeType: 'image/jpeg',
        folder: 'campaigns',
      });

      const resultISRA = await storage.uploadImage({
        bucket: 'isra-bucket',
        buffer: testBuffer,
        extension: 'jpg',
        mimeType: 'image/jpeg',
        folder: 'travels',
      });

      // Vérifie que les URLs pointent vers les bons buckets
      expect(resultAHI.url).toContain('ahi-bucket');
      expect(resultISRA.url).toContain('isra-bucket');
    });

    it('should download from different buckets', async () => {
      const downloadAHI = await storage.downloadImage({
        bucket: 'ahi-bucket',
        filename: 'test-ahi.jpg',
        folder: 'campaigns',
      });

      const downloadISRA = await storage.downloadImage({
        bucket: 'isra-bucket',
        filename: 'test-isra.jpg',
        folder: 'travels',
      });

      expect(downloadAHI.buffer).toBeDefined();
      expect(downloadISRA.buffer).toBeDefined();
    });

    it('should delete from different buckets', async () => {
      await expect(
        storage.deleteImage({
          bucket: 'ahi-bucket',
          filename: 'test-ahi.jpg',
        }),
      ).resolves.not.toThrow();

      await expect(
        storage.deleteImage({
          bucket: 'isra-bucket',
          filename: 'test-isra.jpg',
        }),
      ).resolves.not.toThrow();
    });
  });

  describe('Real-World Usage Scenario', () => {
    it('should support parallel operations on different buckets', async () => {
      const testBuffer = Buffer.from('test data');

      // Simule un service qui upload vers 2 buckets simultanément
      const [resultAHI, resultISRA] = await Promise.all([
        storage.uploadImage({
          bucket: 'ahi-media-bucket',
          buffer: testBuffer,
          extension: 'png',
          mimeType: 'image/png',
          folder: 'donations/receipts',
        }),
        storage.uploadImage({
          bucket: 'isra-media-bucket',
          buffer: testBuffer,
          extension: 'png',
          mimeType: 'image/png',
          folder: 'travels/photos',
        }),
      ]);

      expect(resultAHI.url).toContain('ahi-media-bucket');
      expect(resultAHI.url).toContain('donations/receipts');

      expect(resultISRA.url).toContain('isra-media-bucket');
      expect(resultISRA.url).toContain('travels/photos');
    });
  });

  describe('Copy-Paste Reusability', () => {
    it('should work in another project without modifications', async () => {
      // ✅ Ce code peut être copié dans un autre projet tel quel
      const externalStorage = new GoogleCloudStorage();

      const uploadPromise = externalStorage.uploadImage({
        bucket: 'external-project-bucket',
        buffer: Buffer.from('data'),
        extension: 'jpg',
        mimeType: 'image/jpeg',
      });

      await expect(uploadPromise).resolves.toBeDefined();
    });
  });
});

describe('GoogleCloudStorage - Usage Examples', () => {
  it('example: MediaService with multi-bucket', async () => {
    // ✅ Exemple d'utilisation dans un service
    class MediaService {
      private storage: GoogleCloudStorage;

      constructor() {
        this.storage = new GoogleCloudStorage();
      }

      async uploadAHICampaignImage(buffer: Buffer): Promise<string> {
        const result = await this.storage.uploadImage({
          bucket: 'ahi-campaigns-bucket',
          buffer,
          extension: 'jpg',
          mimeType: 'image/jpeg',
          folder: 'campaigns',
        });
        return result.url;
      }

      async uploadISRATravelPhoto(buffer: Buffer): Promise<string> {
        const result = await this.storage.uploadImage({
          bucket: 'isra-travels-bucket',
          buffer,
          extension: 'jpg',
          mimeType: 'image/jpeg',
          folder: 'photos',
        });
        return result.url;
      }
    }

    const service = new MediaService();
    const testBuffer = Buffer.from('test image');

    const [ahiUrl, israUrl] = await Promise.all([
      service.uploadAHICampaignImage(testBuffer),
      service.uploadISRATravelPhoto(testBuffer),
    ]);

    expect(ahiUrl).toContain('ahi-campaigns-bucket');
    expect(israUrl).toContain('isra-travels-bucket');
  });
});
