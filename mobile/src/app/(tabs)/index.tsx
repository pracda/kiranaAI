import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { dashboard, products } from '@/data/mockData';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, fontWeight, radius, spacing } from '@/theme/theme';

/** M06 · Home dashboard */
export default function HomeScreen() {
  const lowStock = products.filter((p) => p.status !== 'in_stock');

  return (
    <Screen>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.greeting}>Good morning 👋</Text>
          <Text style={styles.sub}>Here's how your business is doing today</Text>
        </View>
        <View style={styles.todayPill}>
          <Text style={styles.todayText}>Today</Text>
        </View>
      </View>

      <View style={styles.row}>
        <StatCard
          label="Sales today"
          value={formatNpr(dashboard.salesToday)}
          caption={`↑ ${dashboard.salesChangePct}% vs yesterday`}
          captionTone="success"
        />
        <StatCard label="Expenses" value={formatNpr(dashboard.expensesToday)} caption="Today" />
      </View>
      <View style={styles.row}>
        <StatCard label="Gross profit*" value={formatNpr(dashboard.grossProfit)} caption="Estimated" />
        <StatCard
          label="Customer credit"
          value={formatNpr(dashboard.customerCredit)}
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
        {lowStock.map((p, i) => (
          <ListRow
            key={p.id}
            title={`${p.name}${p.unit ? ` · ${p.unit}` : ''}`}
            value={p.status === 'out_of_stock' ? 'Out of stock' : `${p.stock} left`}
            valueTone={p.status === 'out_of_stock' ? 'danger' : 'warning'}
            last={i === lowStock.length - 1}
          />
        ))}
        <Button
          label="View inventory"
          variant="secondary"
          size="sm"
          style={styles.inlineBtn}
          onPress={() => router.push('/(tabs)/stock')}
        />
      </SectionCard>

      <SectionCard title="Recent activity">
        <ListRow title="Sale · Sita Store" subtitle="10:32 AM" value={formatNpr(2400)} />
        <ListRow title="Expense · Transport" subtitle="9:50 AM" value={formatNpr(500)} valueTone="muted" />
        <ListRow title="Credit received · Ram" subtitle="9:15 AM" value={formatNpr(1000)} valueTone="success" last />
      </SectionCard>

      <Card style={styles.aiCard}>
        <Text style={styles.aiTitle}>Ask your AI manager</Text>
        <Text style={styles.aiQuote}>"Aaja ko sales kati bhayo?"</Text>
        <Button label="Talk to kiranaAI" style={styles.inlineBtn} onPress={() => router.push('/(tabs)/ai')} />
      </Card>

      <Text style={styles.footnote}>
        *Gross profit is an estimate, not a finalized accounting statement.
      </Text>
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
