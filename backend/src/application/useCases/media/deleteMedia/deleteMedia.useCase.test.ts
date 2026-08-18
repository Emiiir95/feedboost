import { describe, beforeEach, it, expect, vi } from 'vitest';

import { AppError } from '@/application/errors/app.error';
import { pictureFactory } from '@/domain/entities/picture/picture.factory';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getObjectStorageMock } from '@/adapters/objectStorage/objectStorage.mock';
import { getPictureRepositoryMock } from '@/adapters/repositories/pictureRepository/picture.repository.mock';

import { DeleteMediaUseCase } from './deleteMedia.useCase';

describe('GetAllMediaUseCase', () => {
  const pictureRepositoryMock = getPictureRepositoryMock();
  const objectStorageMock = getObjectStorageMock();
  const loggerServiceMock = getLoggerMock();

  const deleteMediaUseCase = new DeleteMediaUseCase(pictureRepositoryMock, objectStorageMock, loggerServiceMock);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should delete media successfully', async () => {
    const picture = pictureFactory();
    pictureRepositoryMock.findById.mockResolvedValue(picture);

    await deleteMediaUseCase.executeDeleteMedia(picture.id);

    expect(objectStorageMock.deleteMediaImage).toHaveBeenCalledWith({
      filename: picture.filename,
    });

    expect(pictureRepositoryMock.delete).toHaveBeenCalledWith(picture.id);
  });

  it('should throw an error if the media is not found', async () => {
    const picture = pictureFactory();
    pictureRepositoryMock.findById.mockResolvedValue(null);

    await expect(deleteMediaUseCase.executeDeleteMedia(picture.id)).rejects.toThrowError(AppError);
  });
});
