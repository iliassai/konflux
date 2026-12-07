import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { SettingsSwitch } from '@/components/you/settings-switch';
import { View } from 'react-native';

type PreferenceCardProps = {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  switchStyle?: 'custom' | 'rnr';
};

export function PreferenceCard({
  title,
  description,
  value,
  onValueChange,
  switchStyle = 'custom',
}: PreferenceCardProps) {
  return (
    <Card size="comfortable" className="flex-row items-center justify-between">
      <View className="flex-1 gap-0.5">
        <Text variant="emphasis">{title}</Text>
        <Text variant="secondary">{description}</Text>
      </View>
      {switchStyle === 'rnr' ? (
        <Switch accessibilityLabel={title} checked={value} onCheckedChange={onValueChange} />
      ) : (
        <SettingsSwitch value={value} onValueChange={onValueChange} label={title} />
      )}
    </Card>
  );
}
