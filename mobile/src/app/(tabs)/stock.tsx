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
import { products } from '@/data/mockData';
import { spacing } from '@/theme/theme';

const statusLabel = {
  in_stock: { text: 'In stock', tone: 'muted' as const },
  low_stock: { text: 'Low stock', tone: 'warning' as const },
  out_of_stock: { text: 'Out of stock', tone: 'danger' as const },
};

/** M09 · Inventory overview */
export default function StockScreen() {
  const [query, setQuery] = useState('');
  const filtered = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  const lowCount = products.filter((p) => p.status !== 'in_stock').length;

  return (
    <Screen>
      <ScreenTitle
        title="Inventory"
        subtitle="Products and stock levels"
        right={<Button label="+ Add" size="sm" onPress={() => router.push('/product/new')} />}
      />

      <Field placeholder="Search products..." value={query} onChangeText={setQuery} style={{ marginBottom: 0 }} />

      <View style={styles.row}>
        <StatCard label="Products" value={`${products.length}`} caption="Active items" />
        <StatCard label="Low stock" value={`${lowCount}`} caption="Need attention" captionTone="warning" />
      </View>

      <Card>
        {filtered.map((p, i) => {
          const s = statusLabel[p.status];
          const qty =
            p.status === 'out_of_stock'
              ? '0 units'
              : `${p.stock} ${p.unit.includes('kg') ? 'bags' : p.unit === 'pack' ? 'pcs' : 'units'}`;
          return (
            <ListRow
              key={p.id}
              title={`${p.name} · ${p.unit}`}
              subtitle={s.text}
              subtitleTone={s.tone}
              value={qty}
              onPress={() => router.push(`/product/${p.id}`)}
              last={i === filtered.length - 1}
            />
          );
        })}
      </Card>

      <Button label="Record stock movement" variant="secondary" onPress={() => router.push('/movement')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
});
