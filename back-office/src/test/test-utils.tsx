import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, renderHook, RenderHookOptions, RenderOptions } from '@testing-library/react';
import React, { ReactElement } from 'react';
import { generatePath, InitialEntry, MemoryRouter, Route, Routes } from 'react-router-dom';

import { ConfirmDialogProvider } from '@/components/molecules/ConfirmDialog';
import { SidebarProvider } from '@/components/shadcn/sidebar';
import { setupSnowFormConfig } from '@/configs/setupSnowForm';

// Setup SnowForm components for tests (idempotent - only runs once)
setupSnowFormConfig();

// One client per render call (retry off → fail fast, no retry delays).
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

/**
 * - `initialEntries`: seed the MemoryRouter history (e.g. a route carrying `:id` params).
 * - `withSidebar`: wrap in the dashboard SidebarProvider (TopBar / SidebarTrigger). OPT-IN because
 *   SidebarProvider renders a wrapper `<div>` that would break `toBeEmptyDOMElement()` assertions.
 */
export type RenderWithProvidersOptions = Omit<RenderOptions, 'wrapper'> & {
  initialEntries?: InitialEntry[];
  withSidebar?: boolean;
};

// MemoryRouter lets components using useNavigate/useParams/Link render without crashing.
const AllProviders = ({
  children,
  queryClient,
  initialEntries,
  withSidebar = false,
}: {
  children: React.ReactNode;
  queryClient: QueryClient;
  initialEntries?: InitialEntry[];
  withSidebar?: boolean;
}) => {
  const content = withSidebar ? (
    <SidebarProvider>
      <ConfirmDialogProvider>{children}</ConfirmDialogProvider>
    </SidebarProvider>
  ) : (
    <ConfirmDialogProvider>{children}</ConfirmDialogProvider>
  );

  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>{content}</MemoryRouter>
    </QueryClientProvider>
  );
};

/**
 * Custom render that wraps a component with all providers (QueryClient + MemoryRouter +
 * ConfirmDialogProvider, optionally SidebarProvider). Use this instead of testing-library's render.
 *
 * @example
 * import { renderWithProviders, screen } from '@/test/test-utils';
 *
 * it('should render', () => {
 *   renderWithProviders(<MyComponent />);
 *   expect(screen.getByTestId('greeting')).toBeInTheDocument();
 * });
 */
export const renderWithProviders = (
  ui: ReactElement,
  { initialEntries, withSidebar, ...options }: RenderWithProvidersOptions = {}
) => {
  // Created OUTSIDE the wrapper body so a component re-render can never re-create it and orphan
  // in-flight queries (React Query testing convention).
  const queryClient = createTestQueryClient();
  return render(ui, {
    wrapper: ({ children }) => (
      <AllProviders queryClient={queryClient} initialEntries={initialEntries} withSidebar={withSidebar}>
        {children}
      </AllProviders>
    ),
    ...options,
  });
};

export const renderHookWithProviders = <TResult, TProps>(
  hook: (props: TProps) => TResult,
  options?: Omit<RenderHookOptions<TProps>, 'wrapper'>
) => {
  const queryClient = createTestQueryClient();
  return renderHook(hook, {
    wrapper: ({ children }) => <AllProviders queryClient={queryClient}>{children}</AllProviders>,
    ...options,
  });
};

/**
 * Render a page at a single parameterized route — collapses the `<Routes><Route path element/></Routes>`
 * + `initialEntries` boilerplate page tests repeat, and always wraps in the dashboard SidebarProvider
 * (a routed page renders the shell → TopBar → SidebarTrigger). The entry URL is built from `path` +
 * `params` (React Router's `generatePath`) + an optional `search`.
 *
 * @example renderAtRoute(<BlogpostDetailPage />, { path: '/blogpost/:blogpostId', params: { blogpostId: 'b-1' } });
 */
export const renderAtRoute = (
  ui: ReactElement,
  { path, params, search, state }: { path: string; params?: Record<string, string>; search?: string; state?: unknown }
) => {
  const pathname = generatePath(path, params);
  const entry: InitialEntry =
    state !== undefined ? { pathname, search: search ?? '', state } : pathname + (search ?? '');
  return renderWithProviders(
    <Routes>
      <Route path={path} element={ui} />
    </Routes>,
    { initialEntries: [entry], withSidebar: true }
  );
};

// Re-export everything from testing-library
export * from '@testing-library/react';
export { userEvent } from '@testing-library/user-event';
