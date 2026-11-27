import { GroupDetailsScreen } from '@/components/groups/group-details-screen';
import { useLocalSearchParams } from 'expo-router';

export default function GroupDetailsRoute() {
  const { groupId, created, joined } = useLocalSearchParams<{
    groupId: string;
    created?: string;
    joined?: string;
  }>();
  return (
    <GroupDetailsScreen
      groupId={groupId}
      showCreatedToast={created === '1'}
      showJoinedToast={joined === '1'}
    />
  );
}
