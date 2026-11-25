import { useState } from 'react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { StatCard } from '@/components/StatCard';
import { purchases } from '@/data/mockData';
import { formatNpr } from '@/theme/format';

const statusTone = { Paid: 'success', Due: 'danger', Partial: 'warning' } as const;

/** M19 · Purchase management */
export default function PurchasesScreen() {
  const [query, setQuery] = useState('');
  const filtered = purchases.filter((p) => p.supplierName.toLowerCase().includes(query.toLowerCase()));

  return (
    <Screen>
      <ScreenTitle title="Purchases" subtitle="Stock bought from suppliers" />
      <StatCard label="This month" value={formatNpr(185000)} caption="18 purchase records" />
      <Button label="+ Record purchase" onPress={() => {}} />
      <Field placeholder="Search purchase / invoice" value={query} onChangeText={setQuery} style={{ marginBottom: 0 }} />
      <Card>
        {filtered.map((p, i) => (
          <ListRow
            key={p.id}
            title={p.supplierName}
            subtitle={`${p.date} · ${p.status}`}
            subtitleTone={statusTone[p.status]}
            value={formatNpr(p.amount)}
            last={i === filtered.length - 1}
          />
        ))}
      </Card>
    </Screen>
  );
}
