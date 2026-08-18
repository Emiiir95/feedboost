import { vi, Mocked } from 'vitest';

import { DeleteMediaUseCaseInterface } from './deleteMedia.useCase.interface';

export const getDeleteMediaUseCaseMock = (): Mocked<DeleteMediaUseCaseInterface> => ({
  executeDeleteMedia: vi.fn(),
});
