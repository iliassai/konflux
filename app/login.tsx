import { AuthView } from '@clerk/expo/native-components';
import { View } from 'react-native';

/** Full-screen native Clerk sign-in and sign-up flow. */
export default function LoginRoute() {
  return (
    <View className="bg-background flex-1">
      <AuthView mode="signInOrUp" isDismissible={false} preferredEmailStrategy="email_code" />
    </View>
  );
}
