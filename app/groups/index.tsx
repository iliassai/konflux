import { GroupActions } from '@/components/groups/group-actions';
import { GroupList } from '@/components/groups/group-list';
import { ScreenHeading } from '@/components/ui/screen-heading';
import { View } from 'react-native';

export default function GroupsScreen() {
  return (
    <View className="bg-background flex-1">
      <View className="px-5 pt-10 pb-3">
        <ScreenHeading eyebrow="Your groups" title="Groups" />
      </View>
      <GroupList />
      <GroupActions />
    </View>
  );
}
