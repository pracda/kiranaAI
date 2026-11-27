import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { SelectField } from '@/components/SelectField';
import { ApiError } from '@/api/client';
import { useCreateExpense } from '@/data/hooks';
import { colors, fontSize, spacing } from '@/theme/theme';

const METHODS = ['Cash', 'QR', 'Bank', 'Credit'];

/** Create an expense */
export default function NewExpenseScreen() {
  const createExpense = useCreateExpense();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState(METHODS[0]);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    const value = parseFloat(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter an amount.');
      return;
    }
    try {
      await createExpense.mutateAsync({
        title: title.trim(),
        category: category.trim() || undefined,
        amount: value,
        method,
      });
      router.back();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save the expense.');
    }
  };

  return (
    <Screen>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm }}>
        Track business spending
      </Text>
      <Field label="Title" placeholder="e.g. Shop rent" value={title} onChangeText={setTitle} />
      <Field label="Category" placeholder="Optional" value={category} onChangeText={setCategory} />
      <Field label="Amount (NPR)" placeholder="0" keyboardType="numeric" value={amount} onChangeText={setAmount} />
      <SelectField label="Method" value={method} options={METHODS} onChange={setMethod} />
      {error ? <Text style={{ fontSize: fontSize.sm, color: colors.danger }}>{error}</Text> : null}
      <Button label="Save expense" onPress={submit} loading={createExpense.isPending} disabled={title.trim().length < 2} />
    </Screen>
  );
}
