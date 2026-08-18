import { Mocked, vi } from 'vitest';

import { GoogleCloudStorageInterface } from './googleCloudStorage.interface';

export const getGoogleCloudStorageMock = (): Mocked<GoogleCloudStorageInterface> => ({
  uploadImage: vi.fn().mockResolvedValue({
    url: 'https://storage.googleapis.com/plume-seo-images/test-image-123456-abc123.jpg',
    filename: 'test-image-123456-abc123.jpg',
    size: 1024,
  }),
  downloadImage: vi.fn().mockResolvedValue({
    buffer: Buffer.from('test'),
  }),
  deleteImage: vi.fn().mockResolvedValue(undefined),
});
