import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';

const CONVERSATIONS = [
  { id: 'h1', title: "Today's sales summary", when: 'Today · 10:45 AM' },
  { id: 'h2', title: "Ram's credit entry", when: 'Yesterday · 4:20 PM' },
  { id: 'h3', title: 'Stock reorder suggestions', when: 'Yesterday · 11:15 AM' },
  { id: 'h4', title: 'Monthly expense review', when: 'Nov 22 · 3:10 PM' },
];

/** M08 · Conversation history */
export default function HistoryScreen() {
  const openChat = () => router.replace('/(tabs)/ai');

  return (
    <Screen>
      <ScreenTitle title="Conversation history" subtitle="Your recent conversations" />
      <Card>
        {CONVERSATIONS.map((c, i) => (
          <ListRow
            key={c.id}
            title={c.title}
            value={c.when}
            valueTone="muted"
            onPress={openChat}
            last={i === CONVERSATIONS.length - 1}
          />
        ))}
      </Card>
      <Button label="Start a new conversation" onPress={openChat} />
    </Screen>
  );
}
