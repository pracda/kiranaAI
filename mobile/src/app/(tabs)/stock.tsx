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
import { ProductStatus } from '@/api/products';
import { useProducts } from '@/data/hooks';
import { spacing } from '@/theme/theme';

const statusLabel: Record<ProductStatus, { text: string; tone: 'muted' | 'warning' | 'danger' }> = {
  IN_STOCK: { text: 'In stock', tone: 'muted' },
  LOW_STOCK: { text: 'Low stock', tone: 'warning' },
  OUT_OF_STOCK: { text: 'Out of stock', tone: 'danger' },
};

/** M09 · Inventory overview */
export default function StockScreen() {
  const [query, setQuery] = useState('');
  const { data, isLoading, isError } = useProducts();
  const products = data ?? [];
  const filtered = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  const lowCount = products.filter((p) => p.status !== 'IN_STOCK').length;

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
        <ListState
          loading={isLoading}
          error={isError}
          empty={!isLoading && filtered.length === 0}
          emptyText="No products yet. Add your first item."
        />
        {filtered.map((p, i) => {
          const s = statusLabel[p.status];
          const unitWord = p.unit.includes('kg') ? 'bags' : p.unit.toLowerCase().includes('pack') ? 'pcs' : 'units';
          const qty = p.status === 'OUT_OF_STOCK' ? '0 units' : `${p.stock} ${unitWord}`;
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
