import { useThemeColors } from '@/lib/theme';
import { NativeTabs } from 'expo-router/native-tabs';
import { useUniwind } from 'uniwind';

export default function AppTabsLayout() {
  const palette = useThemeColors();

  return (
    <NativeTabs
      backgroundColor={palette.background}
      tintColor={palette.primary}
      indicatorColor="transparent"
      rippleColor="transparent"
      iconColor={{ default: palette.secondary, selected: palette.primary }}
      labelStyle={{
        default: { color: palette.secondary, fontSize: 12 },
        selected: { color: palette.primary, fontSize: 12, fontWeight: '600' },
      }}
      disableIndicator
      disableTransparentOnScrollEdge>
      <NativeTabs.Trigger name="calendar">
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
        <NativeTabs.Trigger.Label>Calendar</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="groups">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.3', selected: 'person.3.fill' }}
          md="groups"
        />
        <NativeTabs.Trigger.Label>Groups</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="plans">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'list.bullet.clipboard', selected: 'list.bullet.clipboard.fill' }}
          md="checklist"
        />
        <NativeTabs.Trigger.Label>Plans</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="you">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }}
          md="person"
        />
        <NativeTabs.Trigger.Label>You</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
