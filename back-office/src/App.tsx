import { TooltipProvider } from '@radix-ui/react-tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter } from 'react-router-dom';

import { APIStoreInitializer } from './components/organisms/initializer/APIStoreInitializer';
import { setupSnowFormConfig } from './configs/setupSnowForm';
import { setupSnowTableConfig } from './configs/setupSnowTable';
import { configureZod } from './configs/zod';

import { ConfirmDialogProvider } from '@/components/molecules/ConfirmDialog';
import { Toaster } from '@/components/shadcn/sonner';
import { Router } from '@/containers/router/Router';
import { AuthProvider } from '@/contexts/AuthContext';

import './configs/i18n';

// Initialize SnowForm, SnowTable and Zod configurations
setupSnowFormConfig();
setupSnowTableConfig();
configureZod();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 minutes - données considérées fraîches
      gcTime: 1000 * 60 * 10, // 10 minutes - durée en cache après unmount
      refetchOnWindowFocus: false,
      retry: 0,
    },
  },
});

export const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <AuthProvider>
            <ConfirmDialogProvider>
              <Router />
            </ConfirmDialogProvider>
          </AuthProvider>
        </BrowserRouter>
        <Toaster />
      </TooltipProvider>
      <APIStoreInitializer />
      <ReactQueryDevtools />
    </QueryClientProvider>
  );
};
