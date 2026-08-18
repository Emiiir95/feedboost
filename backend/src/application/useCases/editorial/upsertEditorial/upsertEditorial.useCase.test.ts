/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, beforeEach, vi, expect, it } from 'vitest';

import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getEditorialRepositoryMock } from '@/adapters/repositories/editorialRepository/editorial.repository.mock';

import { UpsertEditorialUseCase } from './upsertEditorial.useCase';
import { UpsertEditorialMode } from './upsertEditorial.useCase.interface';

describe('UpsertEditorialUseCase', () => {
  const loggerServiceMock = getLoggerMock();
  let editorialRepositoryMock: ReturnType<typeof getEditorialRepositoryMock>;
  let upsertEditorialUseCase: UpsertEditorialUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    editorialRepositoryMock = getEditorialRepositoryMock();
    upsertEditorialUseCase = new UpsertEditorialUseCase(editorialRepositoryMock, loggerServiceMock);
  });

  it('should successfully insert or update an editorial', async () => {
    // Arrange
    const lang = 'fr';
    const page = 'home';
    const keys = {
      title: 'New Editorial Title',
      subtitle: 'New Editorial Subtitle',
      description: 'New Editorial Description',
    };

    const existingEditorial: EditorialInterface = {
      lang,
      page,
      keys: {
        title: 'Existing Title',
        subtitle: 'Existing Subtitle',
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    editorialRepositoryMock = getEditorialRepositoryMock({
      findBy: existingEditorial,
    });
    upsertEditorialUseCase = new UpsertEditorialUseCase(editorialRepositoryMock, loggerServiceMock);

    // Act
    await upsertEditorialUseCase.execute({
      page,
      lang,
      keys,
      mode: 'complete' as UpsertEditorialMode,
    });

    // Assert
    expect(editorialRepositoryMock.findBy).toHaveBeenCalledWith({
      lang,
      page,
    });
    expect(editorialRepositoryMock.insertOrUpdate).toHaveBeenCalledWith({
      page,
      lang,
      keys: {
        title: 'New Editorial Title',
        subtitle: 'New Editorial Subtitle',
        description: 'New Editorial Description',
      },
    });
    expect(loggerServiceMock.debug).toHaveBeenCalledWith('Editorial upserted', {
      lang,
      page,
    });
  });

  it('should throw an error if insertOrUpdate fails', async () => {
    // Arrange
    const lang = 'fr';
    const page = 'home';
    const keys = {
      title: 'New Editorial Title',
      subtitle: 'New Editorial Subtitle',
      description: 'New Editorial Description',
    };

    editorialRepositoryMock = getEditorialRepositoryMock();
    editorialRepositoryMock.insertOrUpdate = vi.fn().mockRejectedValue(new Error('Database error'));
    upsertEditorialUseCase = new UpsertEditorialUseCase(editorialRepositoryMock, loggerServiceMock);

    // Act & Assert
    await expect(
      upsertEditorialUseCase.execute({
        page,
        lang,
        keys,
        mode: 'complete' as UpsertEditorialMode,
      }),
    ).rejects.toThrow('Database error');
    expect(editorialRepositoryMock.insertOrUpdate).toHaveBeenCalledWith({
      page,
      lang,
      keys,
    });
  });
});
