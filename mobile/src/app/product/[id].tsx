import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { useProduct, useProductMovements } from '@/data/hooks';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

const movementLabel: Record<string, string> = {
  RECEIVED: 'Purchase received',
  SOLD: 'Sale',
  RETURN: 'Return',
  DAMAGE: 'Damage / loss',
  ADJUSTMENT: 'Adjustment',
};

/** M10 · Product details */
export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: product, isLoading } = useProduct(id);
  const { data: movements } = useProductMovements(id);

  if (!product) {
    return (
      <Screen>
        <ListState loading={isLoading} empty={!isLoading} emptyText="Product not found." />
      </Screen>
    );
  }

  const rows = movements ?? [];

  return (
    <Screen>
      <Card style={styles.hero}>
        <View style={styles.iconWrap}>
          <Ionicons name="cube" size={28} color={colors.primary} />
        </View>
        <Text style={styles.name}>
          {product.name} · {product.unit}
        </Text>
        <Text style={styles.meta}>{product.sku ? `SKU ${product.sku}` : 'Inventory item'}</Text>

        <View style={styles.grid}>
          <Cell label="Selling price" value={formatNpr(product.sellingPrice)} />
          <Cell label="Purchase price" value={formatNpr(product.purchasePrice)} />
          <Cell label="Current stock" value={`${product.stock}`} />
          <Cell label="Reorder level" value={`${product.reorderLevel}`} />
        </View>
      </Card>

      <View style={styles.row}>
        <Button label="Edit product" variant="secondary" style={styles.flex} onPress={() => router.push('/product/new')} />
        <Button label="Record movement" variant="secondary" style={styles.flex} onPress={() => router.push('/movement')} />
      </View>

      <Card>
        <Text style={styles.sectionTitle}>Recent movements</Text>
        <ListState empty={rows.length === 0} emptyText="No stock movements yet." />
        {rows.map((m, i) => (
          <ListRow
            key={m.id}
            title={movementLabel[m.type] ?? m.type}
            subtitle={m.reason ?? undefined}
            value={`${m.quantityDelta > 0 ? '+' : ''}${m.quantityDelta}`}
            valueTone={m.quantityDelta >= 0 ? 'success' : 'danger'}
            last={i === rows.length - 1}
          />
        ))}
      </Card>
    </Screen>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.cellLabel}>{label}</Text>
      <Text style={styles.cellValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.xs },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  name: { fontSize: fontSize.xl, color: colors.text, fontWeight: fontWeight.bold },
  meta: { fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: '100%' },
  cell: { width: '50%', paddingVertical: spacing.md },
  cellLabel: { fontSize: fontSize.sm, color: colors.textMuted },
  cellValue: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold, marginTop: 2 },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  sectionTitle: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold, marginBottom: spacing.sm },
});
