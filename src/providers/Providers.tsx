'use client';

import { ReactNode, useEffect } from 'react';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { SnackbarProvider } from 'notistack';
import { store } from '../store/index';
import { hydrateFromStorage } from '../store/slices/authSlice';
import { AppThemeProvider, useAppTheme } from '../theme/ThemeContext';
import { NotificationProvider } from '@/lib/notifications';
import { Toaster } from 'react-hot-toast';

// Create QueryClient inside component to avoid hydration issues
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        retry: 1,
        staleTime: 5 * 60 * 1000, // 5 minutes
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient() {
  if (typeof window === 'undefined') {
    // Server: always make a new query client
    return makeQueryClient();
  } else {
    // Browser: make a new query client if we don't already have one
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

interface ProvidersProps {
  children: ReactNode;
}

function ThemedApp({ children }: { children: ReactNode }) {
  const { theme } = useAppTheme();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider 
        maxSnack={3}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        autoHideDuration={5000}
      >
        <NotificationProvider showToasts={true}>
          <Toaster position="top-right" />
          {children}
        </NotificationProvider>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export function Providers({ children }: ProvidersProps) {
  const queryClient = getQueryClient();
  
  // Hydrate auth state from localStorage after mount (client-side only)
  useEffect(() => {
    store.dispatch(hydrateFromStorage());
  }, []);
  
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppThemeProvider>
          <ThemedApp>{children}</ThemedApp>
        </AppThemeProvider>
      </QueryClientProvider>
    </Provider>
  );
}
