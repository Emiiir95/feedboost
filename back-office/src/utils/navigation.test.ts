import { describe, expect, it, vi } from 'vitest';

import { goBackOrFallback } from './navigation';

const mockHistoryState = (idx: number | null) => {
  Object.defineProperty(window.history, 'state', {
    value: idx !== null ? { idx, key: 'test-key', usr: null } : null,
    writable: true,
    configurable: true,
  });
};

describe('goBackOrFallback', () => {
  const fallback = '/blogpost';

  it('should go back when there is navigation history (idx > 0)', () => {
    const navigate = vi.fn();
    mockHistoryState(2);

    goBackOrFallback(navigate, fallback);

    expect(navigate).toHaveBeenCalledWith(-1);
  });

  it('should navigate to fallback when idx is 0 (new tab / direct access)', () => {
    const navigate = vi.fn();
    mockHistoryState(0);

    goBackOrFallback(navigate, fallback);

    expect(navigate).toHaveBeenCalledWith(fallback);
  });

  it('should navigate to fallback when history.state is null', () => {
    const navigate = vi.fn();
    mockHistoryState(null);

    goBackOrFallback(navigate, fallback);

    expect(navigate).toHaveBeenCalledWith(fallback);
  });
});
