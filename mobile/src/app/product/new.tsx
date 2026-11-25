import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { SelectField } from '@/components/SelectField';
import { colors, fontSize, spacing } from '@/theme/theme';

const CATEGORIES = ['Grocery', 'Dairy', 'Household', 'Stationery', 'Other'];
const UNITS = ['Piece', 'kg', 'Litre', 'Pack', 'Box'];

/** M11 · Add / edit product */
export default function AddProductScreen() {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [purchase, setPurchase] = useState('');
  const [selling, setSelling] = useState('');
  const [opening, setOpening] = useState('');
  const [lowStock, setLowStock] = useState('');
  const [unit, setUnit] = useState(UNITS[0]);

  return (
    <Screen>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm }}>
        Create an inventory item
      </Text>

      <Field label="Product name" placeholder="e.g. Rice - 25 kg" value={name} onChangeText={setName} />
      <Field label="SKU / barcode" placeholder="Optional" value={sku} onChangeText={setSku} />
      <SelectField label="Category" value={category} options={CATEGORIES} onChange={setCategory} />
      <Field
        label="Purchase price"
        placeholder="NPR"
        keyboardType="numeric"
        value={purchase}
        onChangeText={setPurchase}
      />
      <Field
        label="Selling price"
        placeholder="NPR"
        keyboardType="numeric"
        value={selling}
        onChangeText={setSelling}
      />
      <Field
        label="Opening stock"
        placeholder="Quantity"
        keyboardType="numeric"
        value={opening}
        onChangeText={setOpening}
      />
      <Field
        label="Low-stock alert"
        placeholder="Minimum quantity"
        keyboardType="numeric"
        value={lowStock}
        onChangeText={setLowStock}
      />
      <SelectField label="Unit" value={unit} options={UNITS} onChange={setUnit} />

      <Button label="Save product" onPress={() => router.back()} disabled={name.trim().length < 2} />
    </Screen>
  );
}
