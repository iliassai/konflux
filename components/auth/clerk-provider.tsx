import { ClerkProvider } from '@clerk/expo';
import { useAuth, useUser } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { useEffect, useRef, type PropsWithChildren } from 'react';
import { useMemo } from 'react';
import { Platform } from 'react-native';
import { ApiTokenProvider } from '@/lib/api-auth-context';
import { queryClient } from '@/lib/query-client';

export const clerkPublishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

function ClerkTokenBridge({ children }: PropsWithChildren) {
  const { getToken, userId, isLoaded } = useAuth();
  const { user } = useUser();
  const previousUserId = useRef(userId);
  useEffect(() => {
    if (previousUserId.current !== userId) queryClient.clear();
    previousUserId.current = userId;
  }, [userId]);
  const auth = useMemo(
    () => ({
      getToken,
      userId: userId ?? null,
      isLoaded,
      displayName:
        user?.fullName ??
        user?.firstName ??
        user?.username ??
        user?.primaryEmailAddress?.emailAddress ??
        null,
      email: user?.primaryEmailAddress?.emailAddress ?? null,
    }),
    [getToken, isLoaded, user, userId]
  );
  return <ApiTokenProvider value={auth}>{children}</ApiTokenProvider>;
}

export function AppAuthProvider({ children }: PropsWithChildren) {
  if (!clerkPublishableKey) {
    return <ApiTokenProvider value={null}>{children}</ApiTokenProvider>;
  }

  return (
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      tokenCache={Platform.OS === 'web' ? undefined : tokenCache}>
      <ClerkTokenBridge>{children}</ClerkTokenBridge>
    </ClerkProvider>
  );
}
