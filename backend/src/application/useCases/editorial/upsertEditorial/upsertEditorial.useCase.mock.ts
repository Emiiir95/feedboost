import { vi, Mocked } from 'vitest';

import { UpsertEditorialUseCaseInterface } from './upsertEditorial.useCase.interface';

export const getUpsertEditorialUseCaseMock = (): Mocked<UpsertEditorialUseCaseInterface> => ({
  execute: vi.fn().mockResolvedValue({
    lang: 'fr',
    domain: 'domain',
    page: 'home',
    keys: {
      title: 'Mock Editorial Title',
      subtitle: 'Mock Editorial Subtitle',
      description: 'Mock Editorial Description',
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
});
