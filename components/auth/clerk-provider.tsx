import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import type { PropsWithChildren } from 'react';
import { Platform } from 'react-native';

export const clerkPublishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

export function AppAuthProvider({ children }: PropsWithChildren) {
  if (!clerkPublishableKey) return children;

  return (
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      tokenCache={Platform.OS === 'web' ? undefined : tokenCache}>
      {children}
    </ClerkProvider>
  );
}
