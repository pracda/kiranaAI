import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { ListRow } from '@/components/ListRow';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { StatCard } from '@/components/StatCard';
import { useCustomers } from '@/data/hooks';
import { formatNpr } from '@/theme/format';
import { spacing } from '@/theme/theme';

/** M13 · Customer list */
export default function CustomersScreen() {
  const [query, setQuery] = useState('');
  const { data, isLoading, isError } = useCustomers();
  const customers = data ?? [];
  const filtered = customers.filter(
    (c) => c.name.toLowerCase().includes(query.toLowerCase()) || (c.phone ?? '').includes(query),
  );
  const withCredit = customers.filter((c) => c.outstandingBalance > 0).length;

  return (
    <Screen>
      <ScreenTitle
        title="Customers"
        subtitle="People who buy from you"
        right={<Button label="+ Add" size="sm" onPress={() => router.push('/customer/new')} />}
      />

      <Field placeholder="Search name or phone" value={query} onChangeText={setQuery} style={{ marginBottom: 0 }} />

      <View style={styles.row}>
        <StatCard label="Total customers" value={`${customers.length}`} caption="Active" />
        <StatCard label="With credit" value={`${withCredit}`} caption="Customers" captionTone="warning" />
      </View>

      <Card>
        <ListState
          loading={isLoading}
          error={isError}
          empty={!isLoading && filtered.length === 0}
          emptyText="No customers yet."
        />
        {filtered.map((c, i) => (
          <ListRow
            key={c.id}
            title={c.name}
            subtitle={c.phone}
            value={formatNpr(c.outstandingBalance)}
            valueTone={c.outstandingBalance > 0 ? 'default' : 'muted'}
            onPress={() => router.push(`/customer/${c.id}`)}
            last={i === filtered.length - 1}
          />
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
});
