import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { ListRow } from '@/components/ListRow';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { ApiError } from '@/api/client';
import { useCustomer, useCustomerLedger, useRecordLedger } from '@/data/hooks';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

/** M14 · Customer details */
export default function CustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: customer, isLoading } = useCustomer(id);
  const { data: ledger } = useCustomerLedger(id);
  const recordLedger = useRecordLedger(id);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!customer) {
    return (
      <Screen>
        <ListState loading={isLoading} empty={!isLoading} emptyText="Customer not found." />
      </Screen>
    );
  }

  const entries = ledger ?? [];

  const submit = async (type: 'CREDIT' | 'REPAYMENT') => {
    setError(null);
    const value = parseFloat(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter an amount.');
      return;
    }
    try {
      await recordLedger.mutateAsync({ type, amount: value });
      setAmount('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not record the entry.');
    }
  };

  return (
    <Screen>
      <Text style={styles.name}>{customer.name}</Text>

      <Card style={styles.balanceCard}>
        <Text style={styles.cName}>{customer.name}</Text>
        <Text style={styles.cMeta}>
          {customer.phone ?? 'No phone'}
          {customer.location ? ` · ${customer.location}` : ''}
        </Text>
        <Text style={styles.balance}>{formatNpr(customer.outstandingBalance)}</Text>
        <Text style={styles.balanceLabel}>Outstanding credit balance</Text>
      </Card>

      <Card>
        <Field
          label="Amount (NPR)"
          placeholder="0"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
          style={{ marginBottom: spacing.md }}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.row}>
          <Button
            label="Record repayment"
            style={styles.flex}
            loading={recordLedger.isPending}
            onPress={() => submit('REPAYMENT')}
          />
          <Button
            label="Add credit"
            variant="secondary"
            style={styles.flex}
            loading={recordLedger.isPending}
            onPress={() => submit('CREDIT')}
          />
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Recent ledger activity</Text>
        <ListState empty={entries.length === 0} emptyText="No ledger entries yet." />
        {entries.map((e, i) => (
          <ListRow
            key={e.id}
            title={e.type === 'REPAYMENT' ? 'Repayment' : e.note || 'Credit'}
            subtitle={e.type === 'REPAYMENT' ? e.note ?? undefined : undefined}
            value={`${e.type === 'REPAYMENT' ? '-' : '+'}${formatNpr(e.amount)}`}
            valueTone={e.type === 'REPAYMENT' ? 'success' : 'default'}
            last={i === entries.length - 1}
          />
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: fontSize.xxl, color: colors.text, fontWeight: fontWeight.bold },
  balanceCard: { gap: 2 },
  cName: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold },
  cMeta: { fontSize: fontSize.sm, color: colors.textMuted },
  balance: { fontSize: fontSize.xxl, color: colors.text, fontWeight: fontWeight.bold, marginTop: spacing.sm },
  balanceLabel: { fontSize: fontSize.sm, color: colors.warning },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  error: { fontSize: fontSize.sm, color: colors.danger, marginBottom: spacing.sm },
  sectionTitle: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold, marginBottom: spacing.sm },
});
