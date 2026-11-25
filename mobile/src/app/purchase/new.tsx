import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { SelectField } from '@/components/SelectField';
import { ApiError } from '@/api/client';
import { useCreatePurchase, useProducts, useSuppliers } from '@/data/hooks';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, spacing } from '@/theme/theme';

const NO_SUPPLIER = 'Cash purchase (no supplier)';

/** Record purchase — increases stock and supplier payable. */
export default function CreatePurchaseScreen() {
  const { data: productData, isLoading } = useProducts();
  const { data: supplierData } = useSuppliers();
  const createPurchase = useCreatePurchase();

  const products = productData ?? [];
  const suppliers = supplierData ?? [];
  const productOptions = products.map((p) => `${p.name} · ${p.unit} — ${formatNpr(p.purchasePrice)}`);
  const supplierOptions = [NO_SUPPLIER, ...suppliers.map((s) => s.name)];

  const [supplierLabel, setSupplierLabel] = useState(NO_SUPPLIER);
  const [productLabel, setProductLabel] = useState('');
  const [qty, setQty] = useState('1');
  const [paidNow, setPaidNow] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selected = products[productOptions.indexOf(productLabel)] ?? products[0];
  const supplier = suppliers.find((s) => s.name === supplierLabel);

  const { total, amountPaid, due } = useMemo(() => {
    const quantity = Math.max(0, parseInt(qty || '0', 10) || 0);
    const t = (selected?.purchasePrice ?? 0) * quantity;
    const paid = Math.max(0, parseFloat(paidNow || '0') || 0);
    return { total: t, amountPaid: Math.min(paid, t), due: Math.max(0, t - Math.min(paid, t)) };
  }, [qty, paidNow, selected]);

  const submit = async () => {
    setError(null);
    const quantity = parseInt(qty || '0', 10) || 0;
    if (!selected || quantity <= 0) {
      setError('Choose a product and quantity.');
      return;
    }
    if (due > 0 && !supplier) {
      setError('A purchase on credit needs a supplier.');
      return;
    }
    try {
      await createPurchase.mutateAsync({
        supplierId: supplier?.id,
        supplierName: supplier ? undefined : NO_SUPPLIER,
        items: [{ productId: selected.id, quantity }],
        amountPaid: amountPaid || undefined,
      });
      router.back();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not record the purchase.');
    }
  };

  if (!isLoading && products.length === 0) {
    return (
      <Screen>
        <ListState empty emptyText="Add a product before recording a purchase." />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.lead}>Buy stock from a supplier</Text>

      <SelectField label="Supplier" value={supplierLabel} options={supplierOptions} onChange={setSupplierLabel} />
      {productOptions.length > 0 ? (
        <SelectField
          label="Product"
          value={productLabel || productOptions[0]}
          options={productOptions}
          onChange={setProductLabel}
        />
      ) : null}
      <Field label="Quantity" keyboardType="numeric" value={qty} onChangeText={setQty} />
      <Field label="Paid now (NPR)" placeholder="0" keyboardType="numeric" value={paidNow} onChangeText={setPaidNow} />

      <Card>
        <Row label="Total" value={formatNpr(total)} />
        <Row label="Paid now" value={formatNpr(amountPaid)} />
        <Row label="Due to supplier" value={formatNpr(due)} strong last />
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button label="Record purchase" onPress={submit} loading={createPurchase.isPending} />
      <Text style={styles.note}>Stock increases and the supplier balance updates together.</Text>
    </Screen>
  );
}

function Row({ label, value, strong, last }: { label: string; value: string; strong?: boolean; last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.divider]}>
      <Text style={[styles.rowLabel, strong && styles.rowStrong]}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.rowStrong]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lead: { fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: fontSize.md, color: colors.textMuted },
  rowValue: { fontSize: fontSize.md, color: colors.text },
  rowStrong: { fontWeight: '700', color: colors.text },
  error: { fontSize: fontSize.sm, color: colors.danger },
  note: { fontSize: fontSize.xs, color: colors.textSubtle },
});
