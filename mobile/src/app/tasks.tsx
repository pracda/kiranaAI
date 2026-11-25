import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { tasks } from '@/data/mockData';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

const FILTERS = [
  { key: 'todo', label: 'To-do' },
  { key: 'to-order', label: 'To-order' },
  { key: 'follow-up', label: 'Follow-ups' },
] as const;

/** M21 · Task manager */
export default function TasksScreen() {
  const [active, setActive] = useState<string | null>(null);
  const filtered = active ? tasks.filter((t) => t.bucket === active) : tasks;

  return (
    <Screen>
      <ScreenTitle title="Tasks" subtitle="Keep business follow-ups organized" />

      <View style={styles.chips}>
        {FILTERS.map((f) => (
          <Chip
            key={f.key}
            label={f.label}
            selected={active === f.key}
            onPress={() => setActive((cur) => (cur === f.key ? null : f.key))}
          />
        ))}
      </View>

      <Button label="+ Add task" style={styles.addBtn} onPress={() => {}} />

      <Card>
        {filtered.map((t, i) => (
          <ListRow
            key={t.id}
            title={t.title}
            value={t.priority === 'high' ? `${t.due} · High` : t.due}
            valueTone={t.priority === 'high' ? 'danger' : 'muted'}
            last={i === filtered.length - 1}
          />
        ))}
      </Card>

      <Card>
        <View>
          <ListRow title="Completed today" subtitle="Tasks completed" value="3 / 5" valueTone="success" last />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  addBtn: { alignSelf: 'flex-start' },
});
