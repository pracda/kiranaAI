import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { SelectField } from '@/components/SelectField';
import { StatCard } from '@/components/StatCard';
import { reportSummary } from '@/data/mockData';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, fontWeight, radius, spacing } from '@/theme/theme';

const PERIODS = ['This month', 'This week', 'Last month', 'This year'];

/** M22 · Reports */
export default function ReportsScreen() {
  const [period, setPeriod] = useState(PERIODS[0]);
  const max = Math.max(...reportSummary.salesTrend.map((d) => d.value));

  return (
    <Screen>
      <ScreenTitle title="Reports" subtitle="Understand your business performance" />

      <SelectField label="Reporting period" value={period} options={PERIODS} onChange={setPeriod} />

      <View style={styles.row}>
        <StatCard label="Sales" value={formatNpr(reportSummary.sales)} caption={reportSummary.period} />
        <StatCard label="Expenses" value={formatNpr(reportSummary.expenses)} caption={reportSummary.period} />
      </View>
      <View style={styles.row}>
        <StatCard label="Gross profit*" value={formatNpr(reportSummary.grossProfit)} caption="Estimated" />
        <StatCard
          label="Credit outstanding"
          value={formatNpr(reportSummary.creditOutstanding)}
          caption="Current"
          captionTone="warning"
        />
      </View>

      <Card>
        <Text style={styles.chartTitle}>Sales trend</Text>
        <View style={styles.chart}>
          {reportSummary.salesTrend.map((d, i) => (
            <View key={i} style={styles.barCol}>
              <View style={[styles.bar, { height: 10 + (d.value / max) * 120 }]} />
              <Text style={styles.barLabel}>{d.label}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.chartNote}>Illustrative daily sales pattern</Text>
      </Card>

      <Button label="Export report" variant="secondary" onPress={() => {}} />
      <Text style={styles.footnote}>*Gross profit is an estimate, not a finalized accounting statement.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  chartTitle: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold, marginBottom: spacing.lg },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 150, gap: spacing.sm },
  barCol: { flex: 1, alignItems: 'center', gap: spacing.sm },
  bar: { width: '70%', backgroundColor: colors.primary, borderRadius: radius.sm },
  barLabel: { fontSize: fontSize.xs, color: colors.textMuted },
  chartNote: { fontSize: fontSize.xs, color: colors.textSubtle, marginTop: spacing.md },
  footnote: { fontSize: fontSize.xs, color: colors.textSubtle, textAlign: 'center' },
});
