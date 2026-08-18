import { vi, Mocked } from 'vitest';

import { pictureFactory } from '@/domain/entities/picture/picture.factory';

import { CreateMediaUseCaseInterface } from './createMedia.useCase.interface';

export const getCreateMediaUseCaseMock = (): Mocked<CreateMediaUseCaseInterface> => ({
  executeCreateMedia: vi.fn().mockResolvedValue(pictureFactory()),
});
