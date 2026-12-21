import { useAuth, useClerk, useUser } from '@clerk/expo';
import { useHostedAuth } from '@clerk/expo/hosted-auth';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';

export function ClerkSessionPanel() {
  const { isLoaded, isSignedIn, getToken, userId } = useAuth();
  const { user } = useUser();
  const clerk = useClerk();
  const { startHostedAuth } = useHostedAuth();
  const [busy, setBusy] = useState(false);
  const [authDiagnostic, setAuthDiagnostic] = useState<string | null>(null);

  const authenticate = async (mode: 'sign-in' | 'sign-up') => {
    setBusy(true);
    setAuthDiagnostic(null);
    try {
      const result = await startHostedAuth({ mode });
      if (!result.createdSessionId) {
        setAuthDiagnostic(
          `Clerk browser returned: ${result.authSessionResult?.type ?? 'no result'}.`
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setAuthDiagnostic(sanitizeDiagnostic(message));
    } finally {
      setBusy(false);
    }
  };

  const copySessionToken = async () => {
    setBusy(true);
    try {
      const token = await getToken();
      if (!token) {
        Alert.alert('No session token', 'Sign in to Clerk first, then request a token.');
        return;
      }
      await Clipboard.setStringAsync(token);
      Alert.alert(
        'Token copied',
        'The short-lived Clerk session token is on your clipboard. Do not share or commit it.'
      );
    } catch {
      Alert.alert('Could not get token', 'Check the Clerk connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!isLoaded) {
    return (
      <Card className="items-center p-5">
        <ActivityIndicator />
        <Text className="mt-3">Loading Clerk session…</Text>
      </Card>
    );
  }

  return (
    <Card className="gap-3 p-4">
      <Text variant="subheading">Backend auth test</Text>
      {isSignedIn ? (
        <>
          <Text>{user?.primaryEmailAddress?.emailAddress ?? user?.fullName ?? 'Signed in'}</Text>
          <Text className="text-muted-foreground">Clerk user: {userId}</Text>
          <Button variant="default" size="lg" disabled={busy} onPress={copySessionToken}>
            <Text variant="emphasis">{busy ? 'Working…' : 'Copy session token'}</Text>
          </Button>
          <Button variant="outline" size="lg" disabled={busy} onPress={() => clerk.signOut()}>
            <Text variant="emphasis">Sign out</Text>
          </Button>
        </>
      ) : (
        <>
          <Text className="text-muted-foreground">
            Use a Clerk development account to get a token for the backend API.
          </Text>
          {authDiagnostic ? (
            <View className="border-destructive/30 bg-destructive/10 rounded-lg border p-3">
              <Text className="text-destructive">Clerk sign-in diagnostic: {authDiagnostic}</Text>
              <Text className="text-muted-foreground mt-1">
                Share this message only. Never share a token, key, or full callback URL.
              </Text>
            </View>
          ) : null}
          <View className="flex-row gap-3">
            <Button
              className="flex-1"
              variant="default"
              size="lg"
              disabled={busy}
              onPress={() => authenticate('sign-in')}>
              <Text variant="emphasis">Sign in</Text>
            </Button>
            <Button
              className="flex-1"
              variant="outline"
              size="lg"
              disabled={busy}
              onPress={() => authenticate('sign-up')}>
              <Text variant="emphasis">Sign up</Text>
            </Button>
          </View>
        </>
      )}
    </Card>
  );
}

function sanitizeDiagnostic(message: string): string {
  return message
    .replace(/\b(?:pk|sk)_(?:test|live)_[A-Za-z0-9_$-]+/g, '[redacted key]')
    .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, '[redacted token]')
    .slice(0, 400);
}
