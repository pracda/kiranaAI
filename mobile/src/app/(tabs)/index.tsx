import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { useProducts, useReportSummary, useSales } from '@/data/hooks';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, fontWeight, radius, spacing } from '@/theme/theme';

/** M06 · Home dashboard */
export default function HomeScreen() {
  const { data: report, isLoading } = useReportSummary('TODAY');
  const { data: productData } = useProducts();
  const { data: salesData } = useSales();

  const lowStock = (productData ?? []).filter((p) => p.status !== 'IN_STOCK');
  const recentSales = (salesData ?? []).slice(0, 3);

  return (
    <Screen>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.greeting}>Namaste 👋</Text>
          <Text style={styles.sub}>Here's how your business is doing today</Text>
        </View>
        <View style={styles.todayPill}>
          <Text style={styles.todayText}>Today</Text>
        </View>
      </View>

      <ListState loading={isLoading && !report} />

      <View style={styles.row}>
        <StatCard label="Sales today" value={formatNpr(report?.sales ?? 0)} caption={`${report?.salesCount ?? 0} sales`} />
        <StatCard label="Expenses" value={formatNpr(report?.expenses ?? 0)} caption="Today" />
      </View>
      <View style={styles.row}>
        <StatCard label="Gross profit*" value={formatNpr(report?.grossProfit ?? 0)} caption="Estimated" />
        <StatCard
          label="Customer credit"
          value={formatNpr(report?.creditOutstanding ?? 0)}
          caption="Outstanding"
          captionTone="warning"
        />
      </View>

      <SectionCard
        title="Inventory alerts"
        action={
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{lowStock.length} low stock</Text>
          </View>
        }
      >
        <ListState empty={lowStock.length === 0} emptyText="Stock levels look healthy." />
        {lowStock.slice(0, 4).map((p, i) => (
          <ListRow
            key={p.id}
            title={`${p.name}${p.unit ? ` · ${p.unit}` : ''}`}
            value={p.status === 'OUT_OF_STOCK' ? 'Out of stock' : `${p.stock} left`}
            valueTone={p.status === 'OUT_OF_STOCK' ? 'danger' : 'warning'}
            last={i === Math.min(lowStock.length, 4) - 1}
          />
        ))}
        {lowStock.length > 0 ? (
          <Button
            label="View inventory"
            variant="secondary"
            size="sm"
            style={styles.inlineBtn}
            onPress={() => router.push('/(tabs)/stock')}
          />
        ) : null}
      </SectionCard>

      <SectionCard title="Recent sales">
        <ListState empty={recentSales.length === 0} emptyText="No sales yet today." />
        {recentSales.map((s, i) => (
          <ListRow
            key={s.id}
            title={s.customerName ?? 'Walk-in customer'}
            subtitle={s.paymentMethod}
            value={formatNpr(s.total)}
            last={i === recentSales.length - 1}
          />
        ))}
      </SectionCard>

      <Card style={styles.aiCard}>
        <Text style={styles.aiTitle}>Ask your AI manager</Text>
        <Text style={styles.aiQuote}>"Aaja ko sales kati bhayo?"</Text>
        <Button label="Talk to kiranaAI" style={styles.inlineBtn} onPress={() => router.push('/(tabs)/ai')} />
      </Card>

      <Text style={styles.footnote}>*Gross profit is an estimate, not a finalized accounting statement.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  greeting: { fontSize: fontSize.xxl, color: colors.text, fontWeight: fontWeight.bold },
  sub: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 2 },
  todayPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  todayText: { fontSize: fontSize.sm, color: colors.textMuted },
  row: { flexDirection: 'row', gap: spacing.md },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.warningTint,
  },
  badgeText: { fontSize: fontSize.xs, color: colors.warning, fontWeight: fontWeight.semibold },
  inlineBtn: { marginTop: spacing.md, alignSelf: 'flex-start' },
  aiCard: { backgroundColor: colors.primaryTint, borderColor: colors.primaryTint, gap: spacing.xs },
  aiTitle: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold },
  aiQuote: { fontSize: fontSize.sm, color: colors.primaryDark, fontStyle: 'italic' },
  footnote: { fontSize: fontSize.xs, color: colors.textSubtle, textAlign: 'center' },
});
