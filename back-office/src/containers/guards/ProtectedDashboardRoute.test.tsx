import { type ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { ProtectedDashboardRoute } from './ProtectedDashboardRoute';

import { makeTestUser, setTestAuth } from '@/test/contextState';
import { render, screen } from '@/test/test-utils';

vi.mock('@/components/templates/DashboardLayout', () => ({
  DashboardLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/components/atoms/TopLoadingBar', () => ({
  TopLoadingBar: () => <div data-testid="top-loading-bar" />,
}));

// Multi-route tree (guard → /login redirect vs protected outlet) → raw render + its own MemoryRouter.
const renderGuard = (authorizedRoles: string[] = ['ADMIN'], initialPath = '/') =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<ProtectedDashboardRoute authorizedRoles={authorizedRoles} />}>
          <Route path="*" element={<div data-testid="protected-content" />} />
        </Route>
        <Route path="/login" element={<div data-testid="login-page" />} />
      </Routes>
    </MemoryRouter>
  );

describe('ProtectedDashboardRoute', () => {
  it('shows the loading bar while auth is not ready', () => {
    setTestAuth({ isReady: false });

    renderGuard();

    expect(screen.getByTestId('top-loading-bar')).toBeInTheDocument();
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
    expect(screen.queryByTestId('login-page')).not.toBeInTheDocument();
  });

  it('redirects to /login when ready and unauthenticated', () => {
    // default harness state = ready + logged out
    renderGuard();

    expect(screen.getByTestId('login-page')).toBeInTheDocument();
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });

  it('renders the outlet when ready and the user role is authorized', () => {
    setTestAuth({ user: makeTestUser({ role: 'ADMIN' }) });

    renderGuard(['ADMIN']);

    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });
});
