import { describe, beforeEach, it, expect, vi } from 'vitest';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getObjectStorageMock } from '@/adapters/objectStorage/objectStorage.mock';
import { getPictureRepositoryMock } from '@/adapters/repositories/pictureRepository/picture.repository.mock';

import { CreateMediaUseCase } from './createMedia.useCase';

describe('CreateMediaUseCase', () => {
  const pictureRepositoryMock = getPictureRepositoryMock();
  const objectStorageMock = getObjectStorageMock();
  const loggerServiceMock = getLoggerMock();

  const createMediaUseCase = new CreateMediaUseCase(pictureRepositoryMock, objectStorageMock, loggerServiceMock);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create media successfully', async () => {
    const mockUploadResult = {
      url: 'https://storage.googleapis.com/bucket/test-image.jpg',
      filename: 'test-image.jpg',
    };

    const imageBuffer = Buffer.from('fake image data');
    const mimeType = 'image/jpeg';
    const extension = 'jpg';

    objectStorageMock.saveMediaImage.mockResolvedValue(mockUploadResult);
    pictureRepositoryMock.create.mockResolvedValue(undefined);

    const result = await createMediaUseCase.executeCreateMedia({
      image: imageBuffer,
      mimeType,
      extension,
    });

    expect(objectStorageMock.saveMediaImage).toHaveBeenCalledWith({
      image: imageBuffer,
      mimeType,
      extension,
    });

    expect(pictureRepositoryMock.create).toHaveBeenCalledWith({
      id: expect.any(String) as string,
      url: mockUploadResult.url,
      filename: mockUploadResult.filename,
      mimeType,
      isPublicMedia: true,
    });

    expect(result).toMatchObject({
      id: expect.any(String) as string,
      url: mockUploadResult.url,
      filename: mockUploadResult.filename,
      mimeType,
      createdAt: expect.any(Date) as Date,
      isPublicMedia: true,
    });
  });
});
