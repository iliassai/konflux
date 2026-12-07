import { DefaultSharingRow } from '@/components/you/default-sharing-row';
import { ButtonVariantsScreen } from '@/components/you/button-variants-screen';
import { DefaultVisibilityPicker } from '@/components/you/default-visibility-picker';
import { PreferenceCard } from '@/components/you/preference-card';
import { ProfileRow } from '@/components/you/profile-row';
import { ThemeSelector, type AppTheme } from '@/components/you/theme-selector';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ScreenHeading } from '@/components/ui/screen-heading';
import type { AvailabilityVisibility } from '@/lib/group-store';
import { Uniwind, useUniwind } from 'uniwind';
import { ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';

export default function YouScreen() {
  const { theme, hasAdaptiveThemes } = useUniwind();
  const [showVariants, setShowVariants] = useState(false);
  const [calendarImportEnabled, setCalendarImportEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [widgetEnabled, setWidgetEnabled] = useState(false);
  const [defaultVisibility, setDefaultVisibility] = useState<AvailabilityVisibility>('busy_only');
  const [visibilityPickerVisible, setVisibilityPickerVisible] = useState(false);
  const selectedTheme: AppTheme = hasAdaptiveThemes ? 'system' : theme;

  if (showVariants) {
    return <ButtonVariantsScreen onBack={() => setShowVariants(false)} />;
  }

  return (
    <View className="flex-1 bg-background">
      <View className="gap-4 px-5 pb-3 pt-10">
        <ScreenHeading eyebrow="Account" title="Me" />
        <ProfileRow
          initials="IE"
          name="Ilyas"
          email="Add email when account is connected"
          onEdit={() => Alert.alert('Edit profile', 'Profile editing will be added later.')}
        />
      </View>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-5 px-5 pb-8 pt-2">
        <View className="gap-3">
          <PreferenceCard
            title="Import phone calendar"
            description="Fills busy blocks automatically"
            value={calendarImportEnabled}
            onValueChange={setCalendarImportEnabled}
          />
          <PreferenceCard
            title="Notifications"
            description="Invites, votes and reminders"
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
          />
          <PreferenceCard
            title="Home screen widget"
            description="Today's agenda"
            value={widgetEnabled}
            onValueChange={setWidgetEnabled}
            switchStyle="rnr"
          />
        </View>

        <DefaultSharingRow value={defaultVisibility} onPress={() => setVisibilityPickerVisible(true)} />
        <DefaultVisibilityPicker
          visible={visibilityPickerVisible}
          value={defaultVisibility}
          onSelect={(value) => {
            setDefaultVisibility(value);
            setVisibilityPickerVisible(false);
          }}
          onClose={() => setVisibilityPickerVisible(false)}
        />

        <View className="gap-3">
          <Text variant="sectionLabel">Theme</Text>
          <ThemeSelector value={selectedTheme} onChange={(value) => Uniwind.setTheme(value)} />
        </View>

        <Button
          variant="destructive"
          size="xl"
          className="w-full"
          onPress={() => Alert.alert('Sign out', 'Sign out will be available after authentication is added.')}>
          <Text variant="emphasis">Sign out</Text>
        </Button>

        <Button
          variant="outline"
          size="fieldSm"
          className="w-full justify-between"
          onPress={() => setShowVariants(true)}>
          <Text variant="emphasis">Test variants</Text>
          <Icon as={ChevronRight} className="size-5 text-muted-foreground" />
        </Button>
      </ScrollView>
    </View>
  );
}
