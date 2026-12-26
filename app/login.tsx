import { AuthView } from '@clerk/expo/native-components';
import { Image, useWindowDimensions, View } from 'react-native';

/** Center the native Clerk sign-in and sign-up flow in a responsive frame. */
export default function LoginRoute() {
  const { height, width } = useWindowDimensions();
  const authHeight = Math.min(height * 0.82, 720);
  const authWidth = Math.min(Math.max(width - 32, 0), 440);

  return (
    <View className="bg-background flex-1 items-center justify-center">
      <View
        className="overflow-hidden rounded-3xl"
        style={{ width: authWidth, height: authHeight }}>
        <AuthView
          mode="signInOrUp"
          isDismissible={false}
          preferredEmailStrategy="email_code"
          logo={
            <Image
              source={require('@/assets/images/wordmark-icon.png')}
              style={{ width: 220, height: 44, resizeMode: 'contain' }}
              accessibilityLabel="Konflux"
            />
          }
        />
      </View>
    </View>
  );
}
