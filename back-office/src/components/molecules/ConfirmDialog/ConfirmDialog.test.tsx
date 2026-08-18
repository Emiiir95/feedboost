import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { closeDialog, confirm, ConfirmDialogProvider, confirmDialog } from '.';

// =============================================================================
// Simple Message Dialog Tests
// =============================================================================

describe('confirm() with message', () => {
  it('should render title, message and buttons', async () => {
    const TestComponent = () => (
      <button onClick={() => confirm({ title: 'Delete?', message: 'This cannot be undone.' })}>Open</button>
    );

    render(
      <ConfirmDialogProvider>
        <TestComponent />
      </ConfirmDialogProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByText('Delete?')).toBeInTheDocument();
    expect(screen.getByText('This cannot be undone.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirmer' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeInTheDocument();
  });

  it('should render subtitle when provided', async () => {
    const TestComponent = () => (
      <button onClick={() => confirm({ title: 'Title', subtitle: 'Subtitle text', message: 'Message' })}>Open</button>
    );

    render(
      <ConfirmDialogProvider>
        <TestComponent />
      </ConfirmDialogProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByText('Subtitle text')).toBeInTheDocument();
  });

  it('should render custom button texts', async () => {
    const TestComponent = () => (
      <button onClick={() => confirm({ title: 'Test', message: 'Msg', confirmText: 'Oui', cancelText: 'Non' })}>
        Open
      </button>
    );

    render(
      <ConfirmDialogProvider>
        <TestComponent />
      </ConfirmDialogProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByRole('button', { name: 'Oui' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Non' })).toBeInTheDocument();
  });

  it('should render destructive confirm button', async () => {
    const TestComponent = () => (
      <button onClick={() => confirm({ title: 'Delete', message: 'Sure?', destructive: true })}>Open</button>
    );

    render(
      <ConfirmDialogProvider>
        <TestComponent />
      </ConfirmDialogProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));

    const confirmButton = screen.getByRole('button', { name: 'Confirmer' });
    expect(confirmButton).toHaveClass('bg-destructive');
  });

  it('should resolve true when confirm button clicked', async () => {
    let result: boolean | null = null;

    const TestComponent = () => (
      <button
        onClick={async () => {
          result = await confirm({ title: 'Test', message: 'Msg' });
        }}
      >
        Open
      </button>
    );

    render(
      <ConfirmDialogProvider>
        <TestComponent />
      </ConfirmDialogProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }));

    await waitFor(() => expect(result).toBe(true));
  });

  it('should resolve false when cancel button clicked', async () => {
    let result: boolean | null = null;

    const TestComponent = () => (
      <button
        onClick={async () => {
          result = await confirm({ title: 'Test', message: 'Msg' });
        }}
      >
        Open
      </button>
    );

    render(
      <ConfirmDialogProvider>
        <TestComponent />
      </ConfirmDialogProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }));

    await waitFor(() => expect(result).toBe(false));
  });

  it('should resolve false when close icon clicked', async () => {
    let result: boolean | null = null;

    const TestComponent = () => (
      <button
        onClick={async () => {
          result = await confirm({ title: 'Test', message: 'Msg' });
        }}
      >
        Open
      </button>
    );

    render(
      <ConfirmDialogProvider>
        <TestComponent />
      </ConfirmDialogProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() => expect(result).toBe(false));
  });
});

// =============================================================================
// Custom Content Dialog Tests
// =============================================================================

describe('confirm() with custom content', () => {
  it('should render custom content', async () => {
    const TestComponent = () => (
      <button onClick={() => confirm({ title: 'Edit', content: <div data-testid="custom">Custom Form</div> })}>
        Open
      </button>
    );

    render(
      <ConfirmDialogProvider>
        <TestComponent />
      </ConfirmDialogProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByTestId('custom')).toBeInTheDocument();
    expect(screen.getByText('Custom Form')).toBeInTheDocument();
  });

  it('should resolve false via closeDialog()', async () => {
    let result: boolean | null = null;

    const TestComponent = () => (
      <button
        onClick={async () => {
          result = await confirm({ title: 'Test', content: <button onClick={closeDialog}>Close it</button> });
        }}
      >
        Open
      </button>
    );

    render(
      <ConfirmDialogProvider>
        <TestComponent />
      </ConfirmDialogProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByText('Test')).toBeInTheDocument();

    act(() => closeDialog());

    await waitFor(() => expect(result).toBe(false));
  });

  it('should resolve true via confirmDialog()', async () => {
    let result: boolean | null = null;

    const TestComponent = () => (
      <button
        onClick={async () => {
          result = await confirm({ title: 'Test', content: <button onClick={confirmDialog}>Confirm it</button> });
        }}
      >
        Open
      </button>
    );

    render(
      <ConfirmDialogProvider>
        <TestComponent />
      </ConfirmDialogProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByText('Test')).toBeInTheDocument();

    act(() => confirmDialog());

    await waitFor(() => expect(result).toBe(true));
  });
});
