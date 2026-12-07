import { CalendarDayCell } from '@/components/calendar/calendar-day-cell';
import { EventAccent } from '@/components/events/event-accent';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Card, type CardProps } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { modalSurfaceVariants } from '@/components/ui/modal-surfaces';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { SelectionChip } from '@/components/ui/selection-chip';
import { SelectionIndicator } from '@/components/ui/selection-indicator';
import { Switch } from '@/components/ui/switch';
import { SettingsSwitch } from '@/components/you/settings-switch';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

const buttonVariants: {
  name: string;
  description: string;
  variant: NonNullable<ButtonProps['variant']>;
  label: string;
}[] = [
  { name: 'Default', description: 'Main action', variant: 'default', label: 'Continue' },
  { name: 'Destructive', description: 'Destructive action', variant: 'destructive', label: 'Delete item' },
  { name: 'Destructive outline', description: 'Destructive secondary action', variant: 'destructiveOutline', label: 'Sign out' },
  { name: 'Destructive ghost', description: 'Destructive low emphasis action', variant: 'destructiveGhost', label: 'Cancel' },
  { name: 'Outline', description: 'Secondary action', variant: 'outline', label: 'View details' },
  { name: 'Secondary', description: 'Supporting action', variant: 'secondary', label: 'Maybe later' },
  { name: 'Soft', description: 'Soft accent action', variant: 'soft', label: 'Vote' },
  { name: 'Ghost', description: 'Low emphasis action', variant: 'ghost', label: 'Skip for now' },
  { name: 'Link', description: 'Inline navigation action', variant: 'link', label: 'Learn more' },
];

const badgeVariants: { variant: NonNullable<BadgeProps['variant']>; label: string }[] = [
  { variant: 'default', label: 'Primary' },
  { variant: 'secondary', label: 'Secondary' },
  { variant: 'destructive', label: 'Attention' },
  { variant: 'positive', label: 'Confirmed' },
  { variant: 'soft', label: 'Pending' },
  { variant: 'outline', label: 'Voting' },
];

const cardVariants: { variant: NonNullable<CardProps['variant']>; label: string }[] = [
  { variant: 'surface', label: 'Surface' },
  { variant: 'soft', label: 'Soft accent' },
  { variant: 'selected', label: 'Selected' },
  { variant: 'success', label: 'Confirmed' },
  { variant: 'canvas', label: 'Canvas' },
];

const chipAppearances = ['solid', 'soft', 'outline', 'text'] as const;

function SectionTitle({ children }: { children: string }) {
  return <Text variant="sectionLabel">{children}</Text>;
}

export function ButtonVariantsScreen({ onBack }: { onBack: () => void }) {
  const [customSwitchValue, setCustomSwitchValue] = useState(true);
  const [rnrSwitchValue, setRnrSwitchValue] = useState(false);
  const [checkboxValue, setCheckboxValue] = useState(true);

  return (
    <ScrollView
      className="flex-1 bg-background"
      showsVerticalScrollIndicator={false}
      contentContainerClassName="gap-5 px-5 pb-8 pt-10">
      <ScreenBackButton label="You" accessibilityLabel="Back to You" onPress={onBack} />

      <View className="gap-1">
        <Text variant="screenTitle">Component variants</Text>
        <Text variant="secondary">
          Shared controls using the Nord light or dark theme selected in You.
        </Text>
      </View>

      <View className="gap-3">
        <SectionTitle>BUTTON VARIANTS</SectionTitle>
        {buttonVariants.map(({ name, description, variant, label }) => (
          <Card key={variant} size="compact" className="flex-row items-center justify-between gap-3 bg-gray-100">
            <View className="flex-1 gap-0.5">
              <Text variant="emphasis">{name}</Text>
              <Text variant="caption">{description}</Text>
            </View>
            <Button
              variant={variant}
              size="sm"
              accessibilityLabel={`${name} button preview`}
              onPress={() => {}}>
              <Text>{label}</Text>
            </Button>
          </Card>
        ))}

        <View className="flex-row flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onPress={() => {}}><Text>Small</Text></Button>
          <Button size="default" variant="secondary" onPress={() => {}}><Text>Default</Text></Button>
          <Button size="lg" variant="secondary" onPress={() => {}}><Text>Large</Text></Button>
          <Button size="xl" variant="default" onPress={() => {}}><Text>Extra large</Text></Button>
          <Button size="icon" variant="outline" accessibilityLabel="Add item preview" onPress={() => {}}>
            <Icon as={Plus} className="size-5" />
          </Button>
          <Button size="fab" variant="default" accessibilityLabel="Floating add action preview" onPress={() => {}}>
            <Icon as={Plus} className="size-[26px] text-primary-foreground" />
          </Button>
          <Button size="field" variant="field" onPress={() => {}} className="justify-start">
            <Text>Choose date</Text>
          </Button>
          <Button size="fieldSm" variant="field" onPress={() => {}} className="justify-start">
            <Text>09:30</Text>
          </Button>
          <Button size="back" variant="ghost" onPress={() => {}}><Text>Back</Text></Button>
          <Button size="sm" variant="default" disabled onPress={() => {}}><Text>Disabled</Text></Button>
        </View>
      </View>

      <View className="gap-3">
        <SectionTitle>BADGE VARIANTS</SectionTitle>
        <View className="flex-row flex-wrap gap-2">
          {badgeVariants.map(({ variant, label }) => (
            <Badge key={variant} variant={variant}><Text>{label}</Text></Badge>
          ))}
        </View>
      </View>

      <View className="gap-3">
        <SectionTitle>CARD SURFACES</SectionTitle>
        {cardVariants.map(({ variant, label }) => (
          <Card key={variant} variant={variant} size="compact">
            <Text variant="emphasis">{label}</Text>
            <Text variant="secondary">Reusable surface treatment from the shared Card.</Text>
          </Card>
        ))}
      </View>

      <View className="gap-3">
        <SectionTitle>SELECTION CHIP VARIANTS</SectionTitle>
        {chipAppearances.map((appearance) => (
          <View key={appearance} className="flex-row flex-wrap items-center gap-2">
            <SelectionChip appearance={appearance} selected={false} size="sm" onPress={() => {}}>
              <Text className="capitalize">{appearance}</Text>
            </SelectionChip>
            <SelectionChip appearance={appearance} selected size="sm" onPress={() => {}}>
              <Text className="capitalize">{appearance} selected</Text>
            </SelectionChip>
          </View>
        ))}
        <View className="flex-row items-center gap-4">
          <View className="flex-row items-center gap-2">
            <SelectionIndicator selected={false} shape="radio" />
            <Text variant="secondary">Radio off</Text>
          </View>
          <View className="flex-row items-center gap-2">
            <SelectionIndicator selected shape="radio" />
            <Text variant="secondary">Radio on</Text>
          </View>
        </View>
        <View className="flex-row items-center gap-2">
          <SelectionIndicator selected={false} shape="checkbox" size="md" />
          <Text variant="secondary">Checkbox off</Text>
          <SelectionIndicator selected shape="checkbox" size="md" />
          <Text variant="secondary">Checkbox on</Text>
        </View>
      </View>

      <View className="gap-3">
        <SectionTitle>TEXT FIELD VARIANTS</SectionTitle>
        <TextField editable={false} placeholder="Standard field" size="md" />
        <TextField editable={false} placeholder="Compact field" size="sm" state="invalid" />
      </View>

      <View className="gap-3">
        <SectionTitle>SWITCH AND CHECKBOX</SectionTitle>
        <Card size="comfortable" className="flex-row items-center justify-between">
          <Text variant="secondary">Konflux animated switch</Text>
          <SettingsSwitch value={customSwitchValue} onValueChange={setCustomSwitchValue} label="Konflux animated switch preview" />
        </Card>
        <Card size="comfortable" className="flex-row items-center justify-between">
          <Text variant="secondary">React Native Reusables switch</Text>
          <Switch checked={rnrSwitchValue} onCheckedChange={setRnrSwitchValue} accessibilityLabel="RNR switch preview" />
        </Card>
        <Card size="comfortable" className="flex-row items-center justify-between">
          <Text variant="secondary">React Native Reusables checkbox</Text>
          <View className="flex-row items-center gap-4">
            <View className="flex-row items-center gap-2">
              <Checkbox size="sm" checked={checkboxValue} onCheckedChange={setCheckboxValue} />
              <Text variant="caption">Compact</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Checkbox size="md" checked={checkboxValue} onCheckedChange={setCheckboxValue} />
              <Text variant="caption">Comfortable</Text>
            </View>
          </View>
        </Card>
      </View>

      <View className="gap-3">
        <SectionTitle>MODAL SURFACE</SectionTitle>
        <View className="overflow-hidden rounded-2xl border border-border bg-card p-2">
          <View className={modalSurfaceVariants({ variant: 'sheet' })}>
            <Text variant="emphasis">Sheet surface</Text>
            <Text variant="secondary">The shared Nordic modal surface used for selection flows.</Text>
          </View>
        </View>
        <View className="overflow-hidden rounded-2xl border border-border bg-card p-2">
          <View className={modalSurfaceVariants({ variant: 'dialog' })}>
            <Text variant="emphasis">Dialog surface</Text>
            <Text variant="secondary">Used by the date and time picker dialogs.</Text>
          </View>
        </View>
      </View>

      <View className="gap-3">
        <SectionTitle>CALENDAR DAY STATES</SectionTitle>
        <View className="flex-row items-center justify-center gap-2">
          <CalendarDayCell layout="week" day={1} weekday="M" selected={false} accessibilityLabel="Monday 1" onPress={() => {}} />
          <CalendarDayCell layout="week" day={2} weekday="T" selected today accessibilityLabel="Tuesday 2" onPress={() => {}} />
          <CalendarDayCell layout="week" day={3} weekday="W" selected={false} accessibilityLabel="Wednesday 3" onPress={() => {}} />
        </View>
        <View className="flex-row items-center justify-center gap-2">
          <CalendarDayCell layout="month" day={30} selected={false} outsideMonth accessibilityLabel="Previous month 30" onPress={() => {}} />
          <CalendarDayCell layout="month" day={1} selected today accessibilityLabel="Today, 1" onPress={() => {}} />
          <CalendarDayCell layout="month" day={2} selected={false} accessibilityLabel="2" onPress={() => {}} />
        </View>
      </View>

      <View className="gap-3">
        <SectionTitle>EVENT ACCENTS</SectionTitle>
        <Card size="compact" className="flex-row items-center gap-3">
          <EventAccent accent="primary" />
          <Text variant="secondary">Primary</Text>
          <EventAccent accent="positive" />
          <Text variant="secondary">Positive</Text>
          <EventAccent accent="violet" />
          <Text variant="secondary">Violet</Text>
        </Card>
      </View>
    </ScrollView>
  );
}
