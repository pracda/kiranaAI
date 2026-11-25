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
import { PaymentMethod } from '@/api/salesApi';
import { useCreateSale, useCustomers, useProducts } from '@/data/hooks';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, spacing } from '@/theme/theme';

const PAYMENTS: { label: string; value: PaymentMethod }[] = [
  { label: 'Cash', value: 'CASH' },
  { label: 'QR', value: 'QR' },
  { label: 'Credit / Udharo', value: 'CREDIT' },
  { label: 'Bank', value: 'BANK' },
];

const WALK_IN = 'Walk-in customer';

/** M17 · Create sale */
export default function CreateSaleScreen() {
  const { data: productData, isLoading } = useProducts();
  const { data: customerData } = useCustomers();
  const createSale = useCreateSale();

  const products = productData ?? [];
  const customers = customerData ?? [];
  const productOptions = products.map((p) => `${p.name} · ${p.unit} — ${formatNpr(p.sellingPrice)}`);
  const customerOptions = [WALK_IN, ...customers.map((c) => c.name)];

  const [customerLabel, setCustomerLabel] = useState(WALK_IN);
  const [productLabel, setProductLabel] = useState('');
  const [qty, setQty] = useState('1');
  const [discount, setDiscount] = useState('');
  const [paymentLabel, setPaymentLabel] = useState(PAYMENTS[0].label);
  const [error, setError] = useState<string | null>(null);

  const selected = products[productOptions.indexOf(productLabel)] ?? products[0];
  const paymentMethod = PAYMENTS.find((p) => p.label === paymentLabel)?.value ?? 'CASH';
  const customer = customers.find((c) => c.name === customerLabel);

  const { subtotal, discountValue, total } = useMemo(() => {
    const quantity = Math.max(0, parseInt(qty || '0', 10) || 0);
    const sub = (selected?.sellingPrice ?? 0) * quantity;
    const disc = Math.max(0, parseInt(discount || '0', 10) || 0);
    return { subtotal: sub, discountValue: disc, total: Math.max(0, sub - disc) };
  }, [qty, discount, selected]);

  const submit = async () => {
    setError(null);
    const quantity = parseInt(qty || '0', 10) || 0;
    if (!selected || quantity <= 0) {
      setError('Choose a product and quantity.');
      return;
    }
    if (paymentMethod === 'CREDIT' && !customer) {
      setError('A credit sale needs a customer.');
      return;
    }
    try {
      await createSale.mutateAsync({
        customerId: customer?.id,
        customerName: customer ? undefined : WALK_IN,
        items: [{ productId: selected.id, quantity }],
        discount: discountValue || undefined,
        paymentMethod,
      });
      router.back();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not record the sale.');
    }
  };

  if (!isLoading && products.length === 0) {
    return (
      <Screen>
        <ListState empty emptyText="Add a product before creating a sale." />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.lead}>Add items and choose payment</Text>

      <SelectField label="Customer" value={customerLabel} options={customerOptions} onChange={setCustomerLabel} />
      {productOptions.length > 0 ? (
        <SelectField
          label="Product"
          value={productLabel || productOptions[0]}
          options={productOptions}
          onChange={setProductLabel}
        />
      ) : null}
      <Field label="Quantity" keyboardType="numeric" value={qty} onChangeText={setQty} />
      <Field label="Discount" placeholder="NPR 0" keyboardType="numeric" value={discount} onChangeText={setDiscount} />

      <Card>
        <Row label="Subtotal" value={formatNpr(subtotal)} />
        <Row label="Discount" value={formatNpr(discountValue)} />
        <Row label="Total" value={formatNpr(total)} strong last />
      </Card>

      <SelectField label="Payment method" value={paymentLabel} options={PAYMENTS.map((p) => p.label)} onChange={setPaymentLabel} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button label="Record sale" onPress={submit} loading={createSale.isPending} />
      <Text style={styles.note}>Inventory and customer credit are updated together after confirmation.</Text>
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
