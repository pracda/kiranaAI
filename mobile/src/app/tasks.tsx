import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ListRow } from '@/components/ListRow';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { ApiTask } from '@/api/tasksApi';
import { useTasks, useUpdateTask } from '@/data/hooks';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

const FILTERS: { key: ApiTask['bucket']; label: string }[] = [
  { key: 'TODO', label: 'To-do' },
  { key: 'TO_ORDER', label: 'To-order' },
  { key: 'FOLLOW_UP', label: 'Follow-ups' },
];

/** M21 · Task manager */
export default function TasksScreen() {
  const [active, setActive] = useState<ApiTask['bucket'] | null>(null);
  const { data, isLoading, isError } = useTasks();
  const updateTask = useUpdateTask();

  const tasks = data ?? [];
  const filtered = active ? tasks.filter((t) => t.bucket === active) : tasks;
  const doneCount = tasks.filter((t) => t.done).length;

  const toggle = (t: ApiTask) =>
    updateTask.mutate({ id: t.id, title: t.title, dueOn: t.dueOn, priority: t.priority, bucket: t.bucket, done: !t.done });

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

      <Button label="+ Add task" style={styles.addBtn} onPress={() => router.push('/task/new')} />

      <Card>
        <ListState
          loading={isLoading}
          error={isError}
          empty={!isLoading && filtered.length === 0}
          emptyText="No tasks yet. Add your first follow-up."
        />
        {filtered.map((t, i) => (
          <Pressable key={t.id} onPress={() => toggle(t)}>
            <ListRow
              title={t.done ? `✓ ${t.title}` : t.title}
              subtitle={t.done ? 'Completed' : undefined}
              subtitleTone="success"
              value={t.priority === 'HIGH' ? `${t.dueOn ?? ''} · High` : (t.dueOn ?? undefined)}
              valueTone={t.priority === 'HIGH' ? 'danger' : 'muted'}
              last={i === filtered.length - 1}
            />
          </Pressable>
        ))}
      </Card>

      <Card>
        <ListRow
          title="Completed"
          subtitle="Tap a task to toggle"
          value={`${doneCount} / ${tasks.length}`}
          valueTone="success"
          last
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  addBtn: { alignSelf: 'flex-start' },
});
