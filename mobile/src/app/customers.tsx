import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { StatCard } from '@/components/StatCard';
import { customers } from '@/data/mockData';
import { formatNpr } from '@/theme/format';
import { spacing } from '@/theme/theme';

/** M13 · Customer list */
export default function CustomersScreen() {
  const [query, setQuery] = useState('');
  const filtered = customers.filter(
    (c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query),
  );
  const withCredit = customers.filter((c) => c.outstanding > 0).length;

  return (
    <Screen>
      <ScreenTitle
        title="Customers"
        subtitle="People who buy from you"
        right={<Button label="+ Add" size="sm" onPress={() => {}} />}
      />

      <Field placeholder="Search name or phone" value={query} onChangeText={setQuery} style={{ marginBottom: 0 }} />

      <View style={styles.row}>
        <StatCard label="Total customers" value="186" caption="Active" />
        <StatCard label="With credit" value={`${withCredit > 1 ? 34 : withCredit}`} caption="Customers" captionTone="warning" />
      </View>

      <Card>
        {filtered.map((c, i) => (
          <ListRow
            key={c.id}
            title={c.name}
            subtitle={c.phone}
            value={formatNpr(c.outstanding)}
            valueTone={c.outstanding > 0 ? 'default' : 'muted'}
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
