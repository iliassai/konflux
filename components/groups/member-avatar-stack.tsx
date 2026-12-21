import { Text } from '@/components/ui/text';
import { View } from 'react-native';

export type AvatarMember = { id: string; initials: string; name: string };

type MemberAvatarStackProps = {
  members: AvatarMember[];
  totalMembers: number;
  maxVisible?: number;
};

export function MemberAvatarStack({
  members,
  totalMembers,
  maxVisible = 3,
}: MemberAvatarStackProps) {
  const visibleMembers = members.slice(0, maxVisible);
  const remaining = Math.max(0, totalMembers - visibleMembers.length);

  return (
    <View className="flex-row items-center pl-2">
      {visibleMembers.map((member, index) => (
        <View
          key={member.id}
          accessible
          accessibilityLabel={member.name}
          className={`border-card bg-accent-soft size-8 items-center justify-center rounded-full border-2 ${index > 0 ? '-ml-2' : ''}`}>
          <Text variant="avatarInitials">{member.initials}</Text>
        </View>
      ))}
      {remaining > 0 && (
        <View className="border-card bg-accent-soft -ml-2 size-8 items-center justify-center rounded-full border-2">
          <Text variant="avatarInitials">+{remaining}</Text>
        </View>
      )}
    </View>
  );
}
