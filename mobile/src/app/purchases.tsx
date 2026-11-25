import { router } from 'expo-router';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { StatCard } from '@/components/StatCard';
import { PurchaseStatus } from '@/api/purchasesApi';
import { usePurchases } from '@/data/hooks';
import { formatNpr } from '@/theme/format';

const statusTone: Record<PurchaseStatus, 'success' | 'danger' | 'warning'> = {
  PAID: 'success',
  DUE: 'danger',
  PARTIAL: 'warning',
};
const statusLabel: Record<PurchaseStatus, string> = { PAID: 'Paid', DUE: 'Due', PARTIAL: 'Partial' };

/** M19 · Purchase management */
export default function PurchasesScreen() {
  const { data, isLoading, isError } = usePurchases();
  const purchases = data ?? [];
  const total = purchases.reduce((a, p) => a + p.total, 0);

  return (
    <Screen>
      <ScreenTitle title="Purchases" subtitle="Stock bought from suppliers" />
      <StatCard label="Total" value={formatNpr(total)} caption={`${purchases.length} purchase records`} />
      <Button label="+ Record purchase" onPress={() => router.push('/purchase/new')} />
      <Card>
        <ListState
          loading={isLoading}
          error={isError}
          empty={!isLoading && purchases.length === 0}
          emptyText="No purchases yet."
        />
        {purchases.map((p, i) => (
          <ListRow
            key={p.id}
            title={p.supplierName ?? 'Cash purchase'}
            subtitle={statusLabel[p.status]}
            subtitleTone={statusTone[p.status]}
            value={formatNpr(p.total)}
            last={i === purchases.length - 1}
          />
        ))}
      </Card>
    </Screen>
  );
}
