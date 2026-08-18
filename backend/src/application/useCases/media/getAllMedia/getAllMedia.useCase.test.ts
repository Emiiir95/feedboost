import { describe, beforeEach, it, expect, vi } from 'vitest';

import { pictureFactory } from '@/domain/entities/picture/picture.factory';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getPictureRepositoryMock } from '@/adapters/repositories/pictureRepository/picture.repository.mock';

import { GetAllMediaUseCase } from './getAllMedia.useCase';

describe('GetAllMediaUseCase', () => {
  const pictureRepositoryMock = getPictureRepositoryMock();
  const loggerServiceMock = getLoggerMock();

  const getAllMediaUseCase = new GetAllMediaUseCase(pictureRepositoryMock, loggerServiceMock);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should get all media successfully', async () => {
    const pictures = [pictureFactory(), pictureFactory()];
    pictureRepositoryMock.findAll.mockResolvedValue(pictures);

    const result = await getAllMediaUseCase.executeGetAllMedia();

    expect(pictureRepositoryMock.findAll).toHaveBeenCalledWith({
      isPublicMedia: true,
    });

    expect(result).toEqual(pictures);
  });
});
