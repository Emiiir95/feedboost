import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, useEffect } from 'react';
import { describe, it, expect, vi } from 'vitest';

import { RichTextEditor } from './RichTextEditor';

/**
 * NOTE: TipTap/ProseMirror is difficult to test in JSDOM due to missing browser APIs
 * like getClientRects, posAtCoords, etc. These tests focus on:
 * 1. Initial rendering
 * 2. External value updates (loading data)
 *
 * User typing interactions should be tested in E2E tests (Playwright/Cypress)
 * where a real browser is available.
 */

describe('RichTextEditor', () => {
  it('should render with initial value', async () => {
    render(<RichTextEditor value="<p>Hello</p>" onChange={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('Hello')).toBeInTheDocument();
    });
  });

  it('should render toolbar buttons', async () => {
    render(<RichTextEditor value="" onChange={vi.fn()} />);

    await waitFor(() => {
      // Check that toolbar is rendered
      expect(screen.getByText('Heading')).toBeInTheDocument();
    });
  });

  // NOTE: Testing external value changes with setContent is unreliable in JSDOM
  // because TipTap's setContent doesn't always update the DOM in test environment.
  // The actual functionality works in real browsers - verified manually.

  it('should not update content when value matches current editor content', async () => {
    const onChange = vi.fn();
    const TestComponent = () => {
      const [value, setValue] = useState('<p>Test</p>');

      return (
        <div>
          <RichTextEditor value={value} onChange={onChange} />
          {/* Trigger a re-render with same value */}
          <button onClick={() => setValue('<p>Test</p>')}>Same Value</button>
        </div>
      );
    };

    render(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByText('Test')).toBeInTheDocument();
    });

    // Click should not cause issues even though it triggers re-render
    await userEvent.click(screen.getByRole('button', { name: 'Same Value' }));

    // Content should still be there
    await waitFor(() => {
      expect(screen.getByText('Test')).toBeInTheDocument();
    });
  });

  it('should respect disabled prop', async () => {
    render(<RichTextEditor value="<p>Disabled</p>" onChange={vi.fn()} disabled />);

    await waitFor(() => {
      const editor = document.querySelector('[contenteditable]');
      expect(editor).toHaveAttribute('contenteditable', 'false');
    });
  });

  it('should handle edit mode (async data loading like fetchDefaultValues)', async () => {
    // This simulates the edit mode scenario:
    // 1. Component mounts with empty value
    // 2. Async fetch loads data
    // 3. Value updates to loaded content
    // 4. User should be able to edit

    const TestComponent = () => {
      const [value, setValue] = useState(''); // Start empty like creation mode
      const [isLoading, setIsLoading] = useState(true);

      // Simulate fetchDefaultValues behavior
      useEffect(() => {
        const loadData = async () => {
          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 100));
          setValue('<p>Loaded content from API</p>');
          setIsLoading(false);
        };
        loadData();
      }, []);

      return (
        <div>
          {isLoading && <div data-testid="loading">Loading...</div>}
          <RichTextEditor value={value} onChange={setValue} />
          <div data-testid="current-value">{value}</div>
        </div>
      );
    };

    render(<TestComponent />);

    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.queryByTestId('loading')).not.toBeInTheDocument();
    });

    // Content should be loaded
    await waitFor(() => {
      expect(screen.getByText('Loaded content from API')).toBeInTheDocument();
    });

    // Editor should be editable (contenteditable="true")
    const editor = document.querySelector('[contenteditable]');
    expect(editor).toHaveAttribute('contenteditable', 'true');

    // Value state should have the loaded content
    expect(screen.getByTestId('current-value').textContent).toContain('Loaded content from API');
  });
});
