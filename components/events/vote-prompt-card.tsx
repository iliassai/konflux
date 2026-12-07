import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

type VotePromptCardProps = {
  title: string;
  message: string;
  hasVoted: boolean;
  onVote: () => void;
  votedLabel?: string;
};

export function VotePromptCard({ title, message, hasVoted, onVote, votedLabel = 'Edit vote' }: VotePromptCardProps) {
  return (
    <Card variant="soft" size="flush" className="py-4">
      <CardContent size="compact" className="flex-row items-center justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text variant="cardTitle">{title}</Text>
          <Text variant="secondary">
            {hasVoted ? 'Your vote is recorded' : message}
          </Text>
        </View>
        <Button variant="soft" size="sm" onPress={onVote}>
          <Text>{hasVoted ? votedLabel : 'Vote'}</Text>
        </Button>
      </CardContent>
    </Card>
  );
}
