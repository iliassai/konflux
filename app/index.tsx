import { useAuth } from '@clerk/expo';
import { Redirect, type Href } from 'expo-router';
import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import { ActivityIndicator, View } from 'react-native';
import { Text } from '@/components/ui/text';

export default function Index() {
  if (clerkPublishableKey) return <ClerkEntry />;
  return <Redirect href="/calendar" />;
}

function ClerkEntry() {
  const { isLoaded, isSignedIn } = useAuth({ treatPendingAsSignedOut: false });

  if (!isLoaded) {
    return (
      <View className="bg-background flex-1 items-center justify-center gap-3">
        <ActivityIndicator />
        <Text variant="secondary">Loading your account…</Text>
      </View>
    );
  }

  return <Redirect href={(isSignedIn ? '/calendar' : '/login') as Href} />;
}
