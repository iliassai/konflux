import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import { ClerkLoginScreen } from '@/components/auth/clerk-login-screen';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

export default function LoginRoute() {
  if (clerkPublishableKey) return <ClerkLoginScreen />;

  return (
    <View className="bg-background flex-1 px-5 pt-10">
      <Card className="mt-6 gap-3 p-5">
        <Text variant="pageTitle">Connect your account</Text>
        <Text variant="secondary">
          Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to the mobile app environment and restart Expo to
          enable sign-in.
        </Text>
      </Card>
    </View>
  );
}
