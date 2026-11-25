import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { customerLedger, customers } from '@/data/mockData';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

/** M14 · Customer details */
export default function CustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const customer = customers.find((c) => c.id === id) ?? customers[0];
  const ledger = customerLedger[customer.id] ?? [];

  return (
    <Screen>
      <Text style={styles.name}>{customer.name}</Text>

      <Card style={styles.balanceCard}>
        <Text style={styles.cName}>{customer.name}</Text>
        <Text style={styles.cMeta}>
          {customer.phone}
          {customer.location ? ` · ${customer.location}` : ''}
        </Text>
        <Text style={styles.balance}>{formatNpr(customer.outstanding)}</Text>
        <Text style={styles.balanceLabel}>Outstanding credit balance</Text>
      </Card>

      <View style={styles.row}>
        <Button label="Record repayment" style={styles.flex} onPress={() => {}} />
        <Button label="Add credit" variant="secondary" style={styles.flex} onPress={() => {}} />
      </View>

      <Card>
        <Text style={styles.sectionTitle}>Recent ledger activity</Text>
        {ledger.length === 0 ? (
          <Text style={styles.empty}>No ledger entries yet.</Text>
        ) : (
          ledger.map((e, i) => (
            <ListRow
              key={e.id}
              title={e.label}
              subtitle={e.date}
              value={formatNpr(e.amount)}
              valueTone={e.amount < 0 ? 'success' : 'default'}
              last={i === ledger.length - 1}
            />
          ))
        )}
        <Button label="View full ledger" variant="secondary" size="sm" style={styles.inlineBtn} onPress={() => {}} />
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
  sectionTitle: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold, marginBottom: spacing.sm },
  empty: { fontSize: fontSize.sm, color: colors.textMuted, paddingVertical: spacing.md },
  inlineBtn: { marginTop: spacing.md, alignSelf: 'flex-start' },
});
