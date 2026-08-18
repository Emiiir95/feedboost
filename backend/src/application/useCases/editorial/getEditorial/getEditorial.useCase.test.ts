import { describe, it, expect, beforeEach, vi } from 'vitest';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';

import { AppError } from '@/application/errors/app.error';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getEditorialRepositoryMock } from '@/adapters/repositories/editorialRepository/editorial.repository.mock';

import { GetEditorialUseCase } from './getEditorial.useCase';

describe('GetEditorialUseCase', () => {
  const loggerServiceMock = getLoggerMock();
  const editorialRepositoryMock = getEditorialRepositoryMock();

  const getEditorialUseCase = new GetEditorialUseCase(editorialRepositoryMock, loggerServiceMock);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return editorial for valid parameters', async () => {
    // Arrange
    const mockEditorial: EditorialInterface = {
      lang: 'fr',
      page: 'home',
      keys: {
        title: 'Test Title',
        subtitle: 'Test Subtitle',
        description: 'Test Description',
      },
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    };

    vi.mocked(editorialRepositoryMock.findBy).mockResolvedValue(mockEditorial);

    // Act
    const result = await getEditorialUseCase.execute({
      page: 'home',
      lang: 'fr',
    });

    // Assert
    expect(result).toEqual(mockEditorial);
    expect(editorialRepositoryMock.findBy).toHaveBeenCalledWith({
      lang: 'fr',
      page: 'home',
    });
    expect(editorialRepositoryMock.findBy).toHaveBeenCalledTimes(1);
    expect(loggerServiceMock.debug).toHaveBeenCalledWith('Editorial found', {
      page: 'home',
      lang: 'fr',
    });
  });

  it('should throw AppError when editorial not found', async () => {
    // Arrange
    vi.mocked(editorialRepositoryMock.findBy).mockResolvedValue(null);

    // Act & Assert
    await expect(
      getEditorialUseCase.execute({
        page: 'home',
        lang: 'fr',
      }),
    ).rejects.toThrow(
      new AppError({
        message: 'Editorial not found',
        code: AppErrorCodes.NOT_FOUND_EDITORIAL,
      }),
    );

    expect(editorialRepositoryMock.findBy).toHaveBeenCalledWith({
      lang: 'fr',
      page: 'home',
    });
    expect(editorialRepositoryMock.findBy).toHaveBeenCalledTimes(1);
    expect(loggerServiceMock.debug).not.toHaveBeenCalled();
  });
});
