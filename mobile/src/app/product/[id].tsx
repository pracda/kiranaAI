import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { products } from '@/data/mockData';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

/** M10 · Product details */
export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = products.find((p) => p.id === id) ?? products[0];

  return (
    <Screen>
      <Card style={styles.hero}>
        <View style={styles.iconWrap}>
          <Ionicons name="cube" size={28} color={colors.primary} />
        </View>
        <Text style={styles.name}>
          {product.name} · {product.unit}
        </Text>
        <Text style={styles.meta}>
          {product.sku ? `SKU ${product.sku} · ` : ''}
          {product.category}
        </Text>

        <View style={styles.grid}>
          <View style={styles.cell}>
            <Text style={styles.cellLabel}>Selling price</Text>
            <Text style={styles.cellValue}>{formatNpr(product.sellingPrice)}</Text>
          </View>
          <View style={styles.cell}>
            <Text style={styles.cellLabel}>Purchase price</Text>
            <Text style={styles.cellValue}>{formatNpr(product.purchasePrice)}</Text>
          </View>
          <View style={styles.cell}>
            <Text style={styles.cellLabel}>Current stock</Text>
            <Text style={styles.cellValue}>{product.stock}</Text>
          </View>
          <View style={styles.cell}>
            <Text style={styles.cellLabel}>Reorder level</Text>
            <Text style={styles.cellValue}>{product.reorderLevel}</Text>
          </View>
        </View>
      </Card>

      <View style={styles.row}>
        <Button
          label="Edit product"
          variant="secondary"
          style={styles.flex}
          onPress={() => router.push('/product/new')}
        />
        <Button
          label="Record movement"
          variant="secondary"
          style={styles.flex}
          onPress={() => router.push('/movement')}
        />
      </View>

      <Card>
        <Text style={styles.sectionTitle}>Recent movements</Text>
        <ListRow title="Purchase received" value="+20" valueTone="success" />
        <ListRow title="Sale" value="-3" valueTone="danger" />
        <ListRow title="Sale" value="-2" valueTone="danger" last />
      </Card>
    </Screen>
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
