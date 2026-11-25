import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { Segmented } from '@/components/Segmented';
import { StatCard } from '@/components/StatCard';
import { customers, expenses, sales } from '@/data/mockData';
import { formatNpr } from '@/theme/format';
import { spacing } from '@/theme/theme';

const TABS = ['Sales', 'Credit', 'Expenses'] as const;
type Tab = (typeof TABS)[number];

/** Ledger hub — Sales (M16), Credit/Udharo (M15), Expenses (M18). */
export default function LedgerScreen() {
  const [tab, setTab] = useState<Tab>('Sales');
  const totalOutstanding = customers.reduce((sum, c) => sum + c.outstanding, 0);

  return (
    <Screen>
      <ScreenTitle title="Ledger" subtitle="Sales, credit and spending" />
      <Segmented options={TABS} value={tab} onChange={setTab} />

      {tab === 'Sales' && (
        <>
          <View style={styles.row}>
            <StatCard label="Today" value={formatNpr(24500)} caption="12 transactions" />
            <StatCard label="This month" value={formatNpr(425000)} caption="November" />
          </View>
          <Card>
            {sales.map((s, i) => (
              <ListRow
                key={s.id}
                title={s.customerName}
                subtitle={`${s.time} · ${s.method}`}
                value={formatNpr(s.amount)}
                last={i === sales.length - 1}
              />
            ))}
          </Card>
          <Button label="+ Create sale" onPress={() => router.push('/sale/new')} />
        </>
      )}

      {tab === 'Credit' && (
        <>
          <View style={styles.row}>
            <StatCard label="Total outstanding" value={formatNpr(totalOutstanding)} caption="Across customers" captionTone="warning" />
            <StatCard label="Overdue" value={formatNpr(12500)} caption="Needs follow-up" captionTone="danger" />
          </View>
          <Card>
            {customers.map((c, i) => (
              <ListRow
                key={c.id}
                title={c.name}
                subtitle={
                  c.creditStatus === 'overdue'
                    ? 'Overdue'
                    : c.creditStatus === 'settled'
                      ? 'Settled'
                      : `Due ${c.dueDate}`
                }
                subtitleTone={c.creditStatus === 'overdue' ? 'danger' : c.creditStatus === 'settled' ? 'success' : 'warning'}
                value={formatNpr(c.outstanding)}
                valueTone={c.outstanding > 0 ? 'default' : 'muted'}
                onPress={() => router.push(`/customer/${c.id}`)}
                last={i === customers.length - 1}
              />
            ))}
          </Card>
          <Button label="Record repayment" onPress={() => {}} />
        </>
      )}

      {tab === 'Expenses' && (
        <>
          <StatCard label="This month" value={formatNpr(68400)} caption="Across 42 expenses" />
          <Card>
            {expenses.map((e, i) => (
              <ListRow
                key={e.id}
                title={e.title}
                subtitle={`${e.date} · ${e.method}`}
                value={formatNpr(e.amount)}
                valueTone="muted"
                last={i === expenses.length - 1}
              />
            ))}
          </Card>
          <Button label="+ Add expense" onPress={() => {}} />
        </>
      )}

      <Card>
        <ListRow title="Customers" subtitle="Balances and profiles" onPress={() => router.push('/customers')} />
        <ListRow title="Suppliers" subtitle="Vendors and balances" onPress={() => router.push('/suppliers')} />
        <ListRow title="Purchases" subtitle="Stock bought from suppliers" onPress={() => router.push('/purchases')} />
        <ListRow title="Tasks" subtitle="Follow-ups and reminders" onPress={() => router.push('/tasks')} last />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
});
