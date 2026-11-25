import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { SelectField } from '@/components/SelectField';
import { customers, products } from '@/data/mockData';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, spacing } from '@/theme/theme';

const PAYMENTS = ['Cash', 'QR', 'Credit / Udharo', 'Bank'];

/** M17 · Create sale */
export default function CreateSaleScreen() {
  const customerOptions = ['Walk-in customer', ...customers.map((c) => c.name)];
  const productOptions = products.map((p) => `${p.name} · ${p.unit} — ${formatNpr(p.sellingPrice)}`);

  const [customer, setCustomer] = useState(customerOptions[0]);
  const [productLabel, setProductLabel] = useState(productOptions[0]);
  const [qty, setQty] = useState('1');
  const [discount, setDiscount] = useState('');
  const [payment, setPayment] = useState(PAYMENTS[0]);

  const selected = products[productOptions.indexOf(productLabel)] ?? products[0];
  const { subtotal, discountValue, total } = useMemo(() => {
    const quantity = Math.max(0, parseInt(qty || '0', 10) || 0);
    const sub = selected.sellingPrice * quantity;
    const disc = Math.max(0, parseInt(discount || '0', 10) || 0);
    return { subtotal: sub, discountValue: disc, total: Math.max(0, sub - disc) };
  }, [qty, discount, selected]);

  return (
    <Screen>
      <Text style={styles.lead}>Add items and choose payment</Text>

      <SelectField label="Customer" value={customer} options={customerOptions} onChange={setCustomer} />
      <SelectField label="Product" value={productLabel} options={productOptions} onChange={setProductLabel} />
      <Field label="Quantity" keyboardType="numeric" value={qty} onChangeText={setQty} />
      <Field label="Discount" placeholder="NPR 0" keyboardType="numeric" value={discount} onChangeText={setDiscount} />

      <Card>
        <Row label="Subtotal" value={formatNpr(subtotal)} />
        <Row label="Discount" value={formatNpr(discountValue)} />
        <Row label="Total" value={formatNpr(total)} strong last />
      </Card>

      <SelectField label="Payment method" value={payment} options={PAYMENTS} onChange={setPayment} />

      <Button label="Review sale" onPress={() => router.back()} />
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
  note: { fontSize: fontSize.xs, color: colors.textSubtle },
});
