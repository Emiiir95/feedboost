import { vi, Mocked } from 'vitest';

import { RemoveAdminRightsUseCaseInterface } from './removeAdminRights.useCase.interface';

export const getRemoveAdminRightsUseCaseMock = (): Mocked<RemoveAdminRightsUseCaseInterface> => ({
  executeRemoveAdminRights: vi.fn().mockResolvedValue(undefined),
});
