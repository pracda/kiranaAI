import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { SelectField } from '@/components/SelectField';
import { ApiError } from '@/api/client';
import { ApiMovement } from '@/api/products';
import { useProducts, useRecordMovement } from '@/data/hooks';
import { colors, fontSize, spacing } from '@/theme/theme';

const TYPES: { label: string; value: ApiMovement['type'] }[] = [
  { label: 'Stock received', value: 'RECEIVED' },
  { label: 'Stock sold', value: 'SOLD' },
  { label: 'Adjustment', value: 'ADJUSTMENT' },
  { label: 'Damage / loss', value: 'DAMAGE' },
];

/** M12 · Inventory movement */
export default function MovementScreen() {
  const { data } = useProducts();
  const products = data ?? [];
  const labels = products.map((p) => `${p.name} - ${p.unit}`);

  const [typeLabel, setTypeLabel] = useState(TYPES[0].label);
  const [productLabel, setProductLabel] = useState(labels[0] ?? '');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selectedProduct = products[labels.indexOf(productLabel)] ?? products[0];
  const recordMovement = useRecordMovement(selectedProduct?.id ?? '');
  const type = useMemo(() => TYPES.find((t) => t.label === typeLabel)?.value ?? 'RECEIVED', [typeLabel]);

  const submit = async () => {
    setError(null);
    if (!selectedProduct) {
      setError('Add a product first.');
      return;
    }
    try {
      await recordMovement.mutateAsync({ type, quantity: parseFloat(quantity) || 0, reason: reason.trim() || undefined });
      router.back();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not record the movement.');
    }
  };

  return (
    <Screen>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm }}>
        Adjust or receive inventory
      </Text>

      <SelectField label="Movement type" value={typeLabel} options={TYPES.map((t) => t.label)} onChange={setTypeLabel} />
      {labels.length > 0 ? (
        <SelectField label="Product" value={productLabel || labels[0]} options={labels} onChange={setProductLabel} />
      ) : null}
      <Field label="Quantity" placeholder="Enter quantity" keyboardType="numeric" value={quantity} onChangeText={setQuantity} />
      <Field label="Reason / reference" placeholder="Optional note" value={reason} onChangeText={setReason} />

      {error ? <Text style={{ fontSize: fontSize.sm, color: colors.danger }}>{error}</Text> : null}

      <Button label="Record movement" onPress={submit} loading={recordMovement.isPending} disabled={!quantity.trim()} />
      <Text style={{ fontSize: fontSize.xs, color: colors.textSubtle }}>
        Stock changes are recorded in a traceable movement history.
      </Text>
    </Screen>
  );
}
