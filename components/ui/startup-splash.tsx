import { Image, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';

export function StartupSplash() {
  const offset = useSharedValue(-56);

  useEffect(() => {
    offset.value = withRepeat(
      withTiming(160, { duration: 1100, easing: Easing.linear }),
      -1,
      false
    );
    return () => cancelAnimation(offset);
  }, [offset]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

  return (
    <View className="bg-splash-background flex-1 items-center justify-center gap-5">
      <StatusBar style="dark" />
      <Image
        source={require('@/assets/images/wordmark-icon.png')}
        style={{ width: 220, height: 44, resizeMode: 'contain' }}
        accessibilityLabel="Konflux"
      />
      <View
        className="bg-splash-track h-1 w-40 overflow-hidden rounded-full"
        accessibilityRole="progressbar"
        accessibilityLabel="Loading your account"
        accessibilityState={{ busy: true }}>
        <Animated.View
          className="bg-splash-indicator h-full w-1/3 rounded-full"
          style={indicatorStyle}
        />
      </View>
    </View>
  );
}
