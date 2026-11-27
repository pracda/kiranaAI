import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { Segmented } from '@/components/Segmented';
import { StatCard } from '@/components/StatCard';
import { useCustomers, useExpenses, useSales } from '@/data/hooks';
import { formatNpr } from '@/theme/format';
import { spacing } from '@/theme/theme';

const TABS = ['Sales', 'Credit', 'Expenses'] as const;
type Tab = (typeof TABS)[number];

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Ledger hub — Sales (M16), Credit/Udharo (M15), Expenses (M18). */
export default function LedgerScreen() {
  const [tab, setTab] = useState<Tab>('Sales');
  const sales = useSales();
  const customers = useCustomers();
  const expenses = useExpenses();

  const saleRows = sales.data ?? [];
  const customerRows = customers.data ?? [];
  const expenseRows = expenses.data ?? [];
  const totalOutstanding = sum(customerRows.map((c) => c.outstandingBalance));

  return (
    <Screen>
      <ScreenTitle title="Ledger" subtitle="Sales, credit and spending" />
      <Segmented options={TABS} value={tab} onChange={setTab} />

      {tab === 'Sales' && (
        <>
          <View style={styles.row}>
            <StatCard label="Transactions" value={`${saleRows.length}`} caption="Recorded" />
            <StatCard label="Total" value={formatNpr(sum(saleRows.map((s) => s.total)))} caption="This list" />
          </View>
          <Card>
            <ListState
              loading={sales.isLoading}
              error={sales.isError}
              empty={!sales.isLoading && saleRows.length === 0}
              emptyText="No sales yet. Create your first sale."
            />
            {saleRows.map((s, i) => (
              <ListRow
                key={s.id}
                title={s.customerName ?? 'Walk-in customer'}
                subtitle={s.paymentMethod}
                value={formatNpr(s.total)}
                last={i === saleRows.length - 1}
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
            <StatCard label="With credit" value={`${customerRows.filter((c) => c.outstandingBalance > 0).length}`} caption="Customers" />
          </View>
          <Card>
            <ListState
              loading={customers.isLoading}
              error={customers.isError}
              empty={!customers.isLoading && customerRows.length === 0}
              emptyText="No customers yet."
            />
            {customerRows.map((c, i) => (
              <ListRow
                key={c.id}
                title={c.name}
                subtitle={c.outstandingBalance > 0 ? 'Owes you' : 'Settled'}
                subtitleTone={c.outstandingBalance > 0 ? 'warning' : 'success'}
                value={formatNpr(c.outstandingBalance)}
                valueTone={c.outstandingBalance > 0 ? 'default' : 'muted'}
                onPress={() => router.push(`/customer/${c.id}`)}
                last={i === customerRows.length - 1}
              />
            ))}
          </Card>
        </>
      )}

      {tab === 'Expenses' && (
        <>
          <StatCard label="Total" value={formatNpr(sum(expenseRows.map((e) => e.amount)))} caption={`${expenseRows.length} expenses`} />
          <Card>
            <ListState
              loading={expenses.isLoading}
              error={expenses.isError}
              empty={!expenses.isLoading && expenseRows.length === 0}
              emptyText="No expenses yet."
            />
            {expenseRows.map((e, i) => (
              <ListRow
                key={e.id}
                title={e.title}
                subtitle={[e.incurredOn, e.method].filter(Boolean).join(' · ')}
                value={formatNpr(e.amount)}
                valueTone="muted"
                last={i === expenseRows.length - 1}
              />
            ))}
          </Card>
          <Button label="+ Add expense" onPress={() => router.push('/expense/new')} />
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
