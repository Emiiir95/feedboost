import { vi, Mocked } from 'vitest';

import { pictureFactory } from '@/domain/entities/picture/picture.factory';

import { GetAllMediaUseCaseInterface } from './getAllMedia.useCase.interface';

export const getGetAllMediaUseCaseMock = (): Mocked<GetAllMediaUseCaseInterface> => ({
  executeGetAllMedia: vi.fn().mockResolvedValue([pictureFactory()]),
});
