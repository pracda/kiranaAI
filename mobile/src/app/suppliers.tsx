import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { ListRow } from '@/components/ListRow';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { useSuppliers } from '@/data/hooks';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, spacing } from '@/theme/theme';

/** M20 · Supplier management */
export default function SuppliersScreen() {
  const [query, setQuery] = useState('');
  const { data, isLoading, isError } = useSuppliers();
  const suppliers = data ?? [];
  const filtered = suppliers.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <Screen>
      <ScreenTitle
        title="Suppliers"
        subtitle="Manage your vendors"
        right={<Button label="+ Add" size="sm" onPress={() => router.push('/supplier/new')} />}
      />
      <Field placeholder="Search supplier" value={query} onChangeText={setQuery} style={{ marginBottom: 0 }} />
      <Card>
        <ListState
          loading={isLoading}
          error={isError}
          empty={!isLoading && filtered.length === 0}
          emptyText="No suppliers yet."
        />
        {filtered.map((s, i) => (
          <ListRow
            key={s.id}
            title={s.name}
            subtitle={s.phone}
            value={formatNpr(s.balance)}
            valueTone={s.balance > 0 ? 'default' : 'muted'}
            last={i === filtered.length - 1}
          />
        ))}
      </Card>
      <Text style={{ fontSize: fontSize.xs, color: colors.textSubtle, paddingHorizontal: spacing.xs }}>
        Balances are calculated from purchase and payment records.
      </Text>
    </Screen>
  );
}
