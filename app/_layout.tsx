import '@/global.css';

import { AppAuthProvider, clerkPublishableKey } from '@/components/auth/clerk-provider';
import { queryClient } from '@/lib/query-client';
import { createNavigationTheme, useThemeColors } from '@/lib/theme';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { ThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '@clerk/expo';
import { useUniwind } from 'uniwind';
import * as SplashScreen from 'expo-splash-screen';
import { Platform } from 'react-native';
import { useEffect } from 'react';
import { StartupSplash } from '@/components/ui/startup-splash';

if (Platform.OS !== 'web') void SplashScreen.preventAutoHideAsync();

export { ErrorBoundary } from 'expo-router';

export default function RootLayout() {
  const { theme } = useUniwind();
  const palette = useThemeColors();

  useEffect(() => {
    if (Platform.OS !== 'web') void SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AppAuthProvider>
        <ThemeProvider value={createNavigationTheme(theme, palette)}>
          <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
          {clerkPublishableKey ? <ClerkRoutes /> : <RouteStack clerkEnabled={false} />}
        </ThemeProvider>
      </AppAuthProvider>
    </QueryClientProvider>
  );
}

function ClerkRoutes() {
  const { isLoaded, isSignedIn } = useAuth({ treatPendingAsSignedOut: false });

  if (!isLoaded) return <StartupSplash />;

  return <RouteStack clerkEnabled isLoaded={isLoaded} isSignedIn={Boolean(isSignedIn)} />;
}

function RouteStack({
  clerkEnabled,
  isLoaded = true,
  isSignedIn = false,
}: {
  clerkEnabled: boolean;
  isLoaded?: boolean;
  isSignedIn?: boolean;
}) {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={clerkEnabled && isLoaded && !isSignedIn}>
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={!clerkEnabled || (isLoaded && isSignedIn)}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}
