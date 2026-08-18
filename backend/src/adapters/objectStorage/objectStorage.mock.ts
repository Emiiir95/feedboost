import { vi, type Mocked } from 'vitest';

import { ObjectStorageInterface } from '@/domain/interfaces/adapters/objectStorage.interface';

export const getObjectStorageMock = (): Mocked<ObjectStorageInterface> => ({
  saveMediaImage: vi.fn(),
  deleteMediaImage: vi.fn(),
});
