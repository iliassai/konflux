import { DefaultSharingRow } from '@/components/you/default-sharing-row';
import { ButtonVariantsScreen } from '@/components/you/button-variants-screen';
import { DefaultVisibilityPicker } from '@/components/you/default-visibility-picker';
import { PreferenceCard } from '@/components/you/preference-card';
import { ProfileRow } from '@/components/you/profile-row';
import { ThemeSelector, type AppTheme } from '@/components/you/theme-selector';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { WeeklyAvailabilityEditor } from '@/components/you/weekly-availability-editor';
import { Text } from '@/components/ui/text';
import { ScreenHeading } from '@/components/ui/screen-heading';
import type { AvailabilityVisibility } from '@/lib/group-store';
import { useApiAuth } from '@/lib/api-auth-context';
import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import { useClerk } from '@clerk/expo';
import { useRouter, type Href } from 'expo-router';
import { Uniwind, useUniwind } from 'uniwind';
import { ChevronRight, LogOut } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';

export default function YouScreen() {
  const auth = useApiAuth();
  const { theme, hasAdaptiveThemes } = useUniwind();
  const [showVariants, setShowVariants] = useState(false);
  const [calendarImportEnabled, setCalendarImportEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [widgetEnabled, setWidgetEnabled] = useState(false);
  const [defaultVisibility, setDefaultVisibility] = useState<AvailabilityVisibility>('busy_only');
  const [visibilityPickerVisible, setVisibilityPickerVisible] = useState(false);
  const selectedTheme: AppTheme = hasAdaptiveThemes ? 'system' : theme;
  const profileName = auth?.displayName ?? (auth?.userId ? 'Signed-in user' : 'Not signed in');
  const profileInitials =
    profileName
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toLocaleUpperCase() ?? '')
      .join('') || 'K';

  if (showVariants) {
    return <ButtonVariantsScreen onBack={() => setShowVariants(false)} />;
  }

  return (
    <View className="bg-background flex-1">
      <View className="gap-4 px-5 pt-10 pb-3">
        <ScreenHeading eyebrow="Account" title="Me" />
        <ProfileRow
          initials={profileInitials}
          name={profileName}
          email={
            auth?.email ??
            (auth?.userId ? 'Connected with Clerk' : 'Sign in with Clerk to connect your account')
          }
          onEdit={() => Alert.alert('Profile', 'Profile details come from your Clerk account.')}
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
          />
        </View>

        <DefaultSharingRow
          value={defaultVisibility}
          onPress={() => setVisibilityPickerVisible(true)}
        />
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
          <Text variant="sectionLabel">Weekly availability</Text>
          <WeeklyAvailabilityEditor />
        </View>

        <View className="gap-3">
          <Text variant="sectionLabel">Theme</Text>
          <ThemeSelector value={selectedTheme} onChange={(value) => Uniwind.setTheme(value)} />
        </View>

        <Button
          variant="outline"
          size="fieldSm"
          className="w-full justify-between"
          onPress={() => setShowVariants(true)}>
          <Text variant="emphasis">Test variants</Text>
          <Icon as={ChevronRight} className="text-muted-foreground size-5" />
        </Button>
        {clerkPublishableKey && auth?.userId ? <SignOutButton /> : null}
      </ScrollView>
    </View>
  );
}

function SignOutButton() {
  const clerk = useClerk();
  const router = useRouter();

  const signOut = async () => {
    try {
      await clerk.signOut();
      router.replace('/login' as Href);
    } catch {
      Alert.alert('Could not sign out', 'Please try again.');
    }
  };

  return (
    <Button
      variant="destructiveOutline"
      size="fieldSm"
      className="w-full"
      onPress={() => void signOut()}>
      <Icon as={LogOut} className="text-destructive size-4" />
      <Text variant="emphasis">Sign out</Text>
    </Button>
  );
}
