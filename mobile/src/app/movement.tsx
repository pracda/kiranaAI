import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { SelectField } from '@/components/SelectField';
import { products } from '@/data/mockData';
import { colors, fontSize, spacing } from '@/theme/theme';

const TYPES = ['Stock received', 'Stock sold', 'Adjustment', 'Damage / loss'];

/** M12 · Inventory movement */
export default function MovementScreen() {
  const productOptions = products.map((p) => `${p.name} - ${p.unit}`);
  const [type, setType] = useState(TYPES[0]);
  const [product, setProduct] = useState(productOptions[0]);
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');

  return (
    <Screen>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm }}>
        Adjust or receive inventory
      </Text>

      <SelectField label="Movement type" value={type} options={TYPES} onChange={setType} />
      <SelectField label="Product" value={product} options={productOptions} onChange={setProduct} />
      <Field
        label="Quantity"
        placeholder="Enter quantity"
        keyboardType="numeric"
        value={quantity}
        onChangeText={setQuantity}
      />
      <Field label="Reason / reference" placeholder="Optional note" value={reason} onChangeText={setReason} />

      <Button label="Review movement" onPress={() => router.back()} disabled={!quantity.trim()} />
      <Text style={{ fontSize: fontSize.xs, color: colors.textSubtle }}>
        Stock changes are recorded in a traceable movement history.
      </Text>
    </Screen>
  );
}
