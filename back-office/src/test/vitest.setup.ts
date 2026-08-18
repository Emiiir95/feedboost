import '@testing-library/jest-dom';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';

import { resetTestContexts } from './contextState';
import { server } from './msw-server';

// Mock ResizeObserver for jsdom (used by Radix UI components like Switch)
class ResizeObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  value: ResizeObserverMock,
});

// Mock scrollIntoView for jsdom (used by SnowForm onError)
Element.prototype.scrollIntoView = vi.fn();

// Mock matchMedia for jsdom (read by useIsMobile → shadcn Sidebar / SideView)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
});

// Mock pointer-capture for jsdom (Radix Select reads it when opening)
Element.prototype.hasPointerCapture = vi.fn();
Element.prototype.setPointerCapture = vi.fn();
Element.prototype.releasePointerCapture = vi.fn();

// Mock react-i18next (hoisted before imports)
// `i18n` is exposed too (minimal) because some components read `i18n.language` / `changeLanguage`.
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      language: 'fr',
      resolvedLanguage: 'fr',
      changeLanguage: () => Promise.resolve(),
    },
  }),
  // <Trans i18nKey="..."/> renders as its key (no JSX needed → this file stays .ts)
  Trans: ({ i18nKey }: { i18nKey?: string }) => i18nKey,
  initReactI18next: {
    type: '3rdParty',
    init: () => {},
  },
}));

// Globally stub the AuthContext consumer hook — LOGGED OUT by default (a test drives it via
// setTestAuth). importOriginal keeps the REAL AuthProvider / helper exports. A test of the provider
// itself unmocks with `vi.unmock('@/contexts/AuthContext')`.
vi.mock('@/contexts/AuthContext', async importOriginal => {
  const actual = await importOriginal<typeof import('@/contexts/AuthContext')>();
  const { getTestAuth } = await import('./contextState');
  return { ...actual, useAuthContext: () => getTestAuth() };
});

// MSW Server Setup
// - onUnhandledRequest: 'warn' → surfaces unmocked endpoints without failing the run
// - resetHandlers() clears mocks between tests
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }));
afterEach(() => {
  server.resetHandlers();
  resetTestContexts();
});
afterAll(() => server.close());
