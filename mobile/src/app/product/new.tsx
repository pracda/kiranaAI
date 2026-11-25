import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { SelectField } from '@/components/SelectField';
import { ApiError } from '@/api/client';
import { useCreateProduct } from '@/data/hooks';
import { colors, fontSize, spacing } from '@/theme/theme';

const UNITS = ['Piece', 'kg', 'Litre', 'Pack', 'Box'];

const num = (v: string) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

/** M11 · Add product */
export default function AddProductScreen() {
  const createProduct = useCreateProduct();
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [purchase, setPurchase] = useState('');
  const [selling, setSelling] = useState('');
  const [opening, setOpening] = useState('');
  const [lowStock, setLowStock] = useState('');
  const [unit, setUnit] = useState(UNITS[0]);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    try {
      await createProduct.mutateAsync({
        name: name.trim(),
        unit,
        sku: sku.trim() || undefined,
        sellingPrice: num(selling),
        purchasePrice: num(purchase),
        openingStock: num(opening),
        reorderLevel: num(lowStock),
      });
      router.back();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save the product.');
    }
  };

  return (
    <Screen>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm }}>
        Create an inventory item
      </Text>

      <Field label="Product name" placeholder="e.g. Rice - 25 kg" value={name} onChangeText={setName} />
      <Field label="SKU / barcode" placeholder="Optional" value={sku} onChangeText={setSku} />
      <Field label="Purchase price" placeholder="NPR" keyboardType="numeric" value={purchase} onChangeText={setPurchase} />
      <Field label="Selling price" placeholder="NPR" keyboardType="numeric" value={selling} onChangeText={setSelling} />
      <Field label="Opening stock" placeholder="Quantity" keyboardType="numeric" value={opening} onChangeText={setOpening} />
      <Field label="Low-stock alert" placeholder="Minimum quantity" keyboardType="numeric" value={lowStock} onChangeText={setLowStock} />
      <SelectField label="Unit" value={unit} options={UNITS} onChange={setUnit} />

      {error ? <Text style={{ fontSize: fontSize.sm, color: colors.danger }}>{error}</Text> : null}

      <Button label="Save product" onPress={submit} loading={createProduct.isPending} disabled={name.trim().length < 2} />
    </Screen>
  );
}
