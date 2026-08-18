import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Cookies from 'js-cookie';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthProvider, isAdmin, isAtLeastEditor, isEditor, useAuthContext } from './AuthContext';

import { render, screen, userEvent } from '@/test/test-utils';

// Drive the REAL provider — the global mock (vitest.setup) stubs the consumer hook for every OTHER test.
vi.unmock('@/contexts/AuthContext');

const b64url = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
const makeJwt = (payload: object) => `${b64url({ alg: 'none' })}.${b64url(payload)}.sig`;
const adminJwt = makeJwt({ userId: 'u1', email: 'admin@example.com', role: 'ADMIN' });

const Probe = () => {
  const { user, saveToken, clearUser } = useAuthContext();
  return (
    <div>
      <div data-testid="user">{user ? `${user.email}:${user.role}` : 'anon'}</div>
      <button data-testid="save" onClick={() => saveToken(adminJwt, 'rt-token')} />
      <button data-testid="clear" onClick={() => clearUser()} />
    </div>
  );
};

const renderProvider = (queryClient: QueryClient) =>
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AuthProvider>
          <Probe />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );

describe('AuthContext role helpers', () => {
  it('derives the role gates from the JWT role string', () => {
    expect(isAdmin('ADMIN')).toBe(true);
    expect(isAdmin('EDITOR')).toBe(false);
    expect(isEditor('EDITOR')).toBe(true);
    expect(isEditor('ADMIN')).toBe(false);
    expect(isAtLeastEditor('ADMIN')).toBe(true);
    expect(isAtLeastEditor('EDITOR')).toBe(true);
    expect(isAtLeastEditor('USER')).toBe(false);
    expect(isAtLeastEditor(undefined)).toBe(false);
  });
});

describe('AuthProvider', () => {
  beforeEach(() => {
    Cookies.remove('at');
    Cookies.remove('rt');
  });

  it('starts logged out and decodes the JWT into the user on saveToken', async () => {
    renderProvider(new QueryClient());
    expect(screen.getByTestId('user')).toHaveTextContent('anon');

    await userEvent.setup().click(screen.getByTestId('save'));

    expect(screen.getByTestId('user')).toHaveTextContent('admin@example.com:ADMIN');
    expect(Cookies.get('at')).toBe(adminJwt);
    expect(Cookies.get('rt')).toBe('rt-token');
  });

  it('hydrates the user from the `at` cookie at first render', () => {
    Cookies.set('at', adminJwt);
    renderProvider(new QueryClient());
    expect(screen.getByTestId('user')).toHaveTextContent('admin@example.com:ADMIN');
  });

  it('clearUser wipes the whole query cache and removes the auth cookies', async () => {
    Cookies.set('at', adminJwt);
    const queryClient = new QueryClient();
    const removeQueries = vi.spyOn(queryClient, 'removeQueries');

    renderProvider(queryClient);
    expect(screen.getByTestId('user')).toHaveTextContent('admin@example.com:ADMIN');

    await userEvent.setup().click(screen.getByTestId('clear'));

    expect(removeQueries).toHaveBeenCalled();
    expect(Cookies.get('at')).toBeUndefined();
    expect(Cookies.get('rt')).toBeUndefined();
    expect(screen.getByTestId('user')).toHaveTextContent('anon');
  });
});
