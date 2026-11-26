import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { SelectField } from '@/components/SelectField';
import { StatCard } from '@/components/StatCard';
import { ReportPeriod } from '@/api/reportsApi';
import { useReportSummary } from '@/data/hooks';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, fontWeight, radius, spacing } from '@/theme/theme';

const PERIODS: { label: string; value: ReportPeriod }[] = [
  { label: 'This month', value: 'THIS_MONTH' },
  { label: 'This week', value: 'THIS_WEEK' },
  { label: 'Last month', value: 'LAST_MONTH' },
  { label: 'This year', value: 'THIS_YEAR' },
];

/** M22 · Reports */
export default function ReportsScreen() {
  const [periodLabel, setPeriodLabel] = useState(PERIODS[0].label);
  const period = PERIODS.find((p) => p.label === periodLabel)?.value ?? 'THIS_MONTH';
  const { data, isLoading, isError } = useReportSummary(period);

  const trend = data?.salesTrend ?? [];
  const max = Math.max(1, ...trend.map((d) => d.value));

  return (
    <Screen>
      <ScreenTitle title="Reports" subtitle="Understand your business performance" />
      <SelectField label="Reporting period" value={periodLabel} options={PERIODS.map((p) => p.label)} onChange={setPeriodLabel} />

      <ListState loading={isLoading} error={isError} />

      {data ? (
        <>
          <View style={styles.row}>
            <StatCard label="Sales" value={formatNpr(data.sales)} caption={`${data.salesCount} sales`} />
            <StatCard label="Expenses" value={formatNpr(data.expenses)} caption="This period" />
          </View>
          <View style={styles.row}>
            <StatCard label="Gross profit*" value={formatNpr(data.grossProfit)} caption="Estimated" />
            <StatCard
              label="Credit outstanding"
              value={formatNpr(data.creditOutstanding)}
              caption="Current"
              captionTone="warning"
            />
          </View>

          <Card>
            <Text style={styles.chartTitle}>Sales trend (7 days)</Text>
            <View style={styles.chart}>
              {trend.map((d, i) => (
                <View key={i} style={styles.barCol}>
                  <View style={[styles.bar, { height: 6 + (d.value / max) * 120 }]} />
                  <Text style={styles.barLabel}>{d.label}</Text>
                </View>
              ))}
            </View>
          </Card>

          <Button label="Export report" variant="secondary" onPress={() => {}} />
          <Text style={styles.footnote}>
            *Gross profit is a backend estimate (revenue minus cost of goods sold), not a finalized
            accounting statement.
          </Text>
        </>
      ) : null}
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
  footnote: { fontSize: fontSize.xs, color: colors.textSubtle, textAlign: 'center' },
});
