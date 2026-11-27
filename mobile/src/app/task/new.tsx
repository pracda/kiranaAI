import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { SelectField } from '@/components/SelectField';
import { ApiError } from '@/api/client';
import { ApiTask } from '@/api/tasksApi';
import { useCreateTask } from '@/data/hooks';
import { colors, fontSize, spacing } from '@/theme/theme';

const PRIORITY: { label: string; value: ApiTask['priority'] }[] = [
  { label: 'Normal', value: 'NORMAL' },
  { label: 'High', value: 'HIGH' },
];
const BUCKET: { label: string; value: ApiTask['bucket'] }[] = [
  { label: 'To-do', value: 'TODO' },
  { label: 'To-order', value: 'TO_ORDER' },
  { label: 'Follow-up', value: 'FOLLOW_UP' },
];

/** Create a task */
export default function NewTaskScreen() {
  const createTask = useCreateTask();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState(PRIORITY[0].label);
  const [bucket, setBucket] = useState(BUCKET[0].label);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    try {
      await createTask.mutateAsync({
        title: title.trim(),
        priority: PRIORITY.find((p) => p.label === priority)?.value,
        bucket: BUCKET.find((b) => b.label === bucket)?.value,
      });
      router.back();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save the task.');
    }
  };

  return (
    <Screen>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm }}>
        Add a follow-up or reminder
      </Text>
      <Field label="Task" placeholder="e.g. Order cooking oil" value={title} onChangeText={setTitle} />
      <SelectField label="Priority" value={priority} options={PRIORITY.map((p) => p.label)} onChange={setPriority} />
      <SelectField label="List" value={bucket} options={BUCKET.map((b) => b.label)} onChange={setBucket} />
      {error ? <Text style={{ fontSize: fontSize.sm, color: colors.danger }}>{error}</Text> : null}
      <Button label="Save task" onPress={submit} loading={createTask.isPending} disabled={title.trim().length < 2} />
    </Screen>
  );
}
