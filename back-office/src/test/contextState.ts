import { vi } from 'vitest';

import type { UserType } from '@/contexts/AuthContext';

// Per-test state for the globally-mocked AuthContext hook (mocked once in vitest.setup.ts). The
// default is LOGGED OUT — identical to the real createContext default — so the many tests that never
// touch auth are unaffected. A test that needs a signed-in user calls setTestAuth in a beforeEach.

type AuthContextType = {
  user: UserType | null;
  isReady: boolean;
  saveToken: (accessToken: string, refreshToken: string) => void;
  clearUser: () => void;
};

const defaultAuth = (): AuthContextType => ({
  user: null,
  isReady: true,
  saveToken: vi.fn(),
  clearUser: vi.fn(),
});

// Module-level state is safe: Vitest isolates modules per test file and runs a file's tests
// sequentially — do NOT combine these setters with `it.concurrent` / `describe.concurrent`.
let authState = defaultAuth();

// Read lazily by the mock factory at render time, so a beforeEach setter is reflected.
export const getTestAuth = (): AuthContextType => authState;

export const setTestAuth = (partial: Partial<AuthContextType>): void => {
  authState = { ...authState, ...partial };
};

// Restored after every test (wired in vitest.setup.ts afterEach).
export const resetTestContexts = (): void => {
  authState = defaultAuth();
};

// A neutral signed-in user for page/table/guard tests: an ADMIN. Override `role` (ADMIN/EDITOR/USER)
// or any field per test.
export const makeTestUser = (partial: Partial<UserType> = {}): UserType => ({
  userId: 'test-user-id',
  email: 'admin@example.com',
  role: 'ADMIN',
  ...partial,
});
