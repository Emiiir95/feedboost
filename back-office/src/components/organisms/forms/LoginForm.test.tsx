import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import { LoginForm } from './LoginForm';

import { server } from '@/test/msw-server';
import { renderWithProviders, screen, userEvent, waitFor } from '@/test/test-utils';

describe('LoginForm', () => {
  const defaultProps = {
    onSuccess: vi.fn(),
  };

  it('should render the email and password fields', () => {
    renderWithProviders(<LoginForm {...defaultProps} />);

    expect(document.getElementById('email')).toBeInTheDocument();
    expect(document.getElementById('password')).toBeInTheDocument();
  });

  it('should not call onSuccess when submitting with empty fields', async () => {
    const onSuccess = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<LoginForm onSuccess={onSuccess} />);

    // The required fields are empty → native validation blocks submission, so the mutation never runs.
    await user.click(screen.getByRole('button', { name: /./i }));

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('should call API and onSuccess when form is valid', async () => {
    const onSuccess = vi.fn();
    const user = userEvent.setup();

    let sent: { email: string; password: string } | undefined;
    server.use(
      http.post('/api/public/auth/login', async ({ request }) => {
        sent = (await request.json()) as { email: string; password: string };
        return HttpResponse.json({ accessToken: 'token', refreshToken: 'refresh' });
      })
    );

    renderWithProviders(<LoginForm onSuccess={onSuccess} />);

    const emailInput = document.getElementById('email') as HTMLInputElement;
    const passwordInput = document.getElementById('password') as HTMLInputElement;
    const submitButton = screen.getByRole('button', { name: /./i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'validPassword123');
    await user.click(submitButton);

    // The mutation resolves onSuccess as `(response, params)` → assert the first arg (the tokens).
    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });
    expect(onSuccess.mock.calls[0][0]).toEqual(
      expect.objectContaining({ accessToken: 'token', refreshToken: 'refresh' })
    );
    expect(sent).toEqual({ email: 'test@example.com', password: 'validPassword123' });
  });

  it('should handle API error (invalid credentials)', async () => {
    const onSuccess = vi.fn();
    const user = userEvent.setup();

    server.use(
      http.post('/api/public/auth/login', () => {
        return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 });
      })
    );

    renderWithProviders(<LoginForm onSuccess={onSuccess} />);

    const emailInput = document.getElementById('email') as HTMLInputElement;
    const passwordInput = document.getElementById('password') as HTMLInputElement;
    const submitButton = screen.getByRole('button', { name: /./i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'wrongPassword');
    await user.click(submitButton);

    await waitFor(() => {
      expect(onSuccess).not.toHaveBeenCalled();
    });
  });
});
