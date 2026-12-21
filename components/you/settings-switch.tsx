import { Pressable } from 'react-native';
import { cva } from 'class-variance-authority';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';

const switchTrackVariants = cva('relative h-8 w-14 justify-center rounded-full px-1', {
  variants: {
    checked: {
      true: 'bg-primary',
      false: 'bg-muted',
    },
  },
});

const switchThumbVariants = cva('size-6 rounded-full bg-switch-thumb');

type SettingsSwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: string;
};

export function SettingsSwitch({ value, onValueChange, label }: SettingsSwitchProps) {
  const position = useSharedValue(value ? 24 : 0);

  useEffect(() => {
    position.value = withTiming(value ? 24 : 0, {
      duration: 160,
      easing: Easing.out(Easing.quad),
    });
  }, [position, value]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value }],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      className={switchTrackVariants({ checked: value })}>
      <Animated.View className={switchThumbVariants()} style={thumbStyle} />
    </Pressable>
  );
}
