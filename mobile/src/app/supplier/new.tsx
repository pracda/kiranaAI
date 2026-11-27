import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { ApiError } from '@/api/client';
import { useCreateSupplier } from '@/data/hooks';
import { colors, fontSize, spacing } from '@/theme/theme';

/** Create a supplier */
export default function NewSupplierScreen() {
  const createSupplier = useCreateSupplier();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    try {
      await createSupplier.mutateAsync({ name: name.trim(), phone: phone.trim() || undefined });
      router.back();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save the supplier.');
    }
  };

  return (
    <Screen>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm }}>
        Add a vendor you buy stock from
      </Text>
      <Field label="Name" placeholder="Supplier name" value={name} onChangeText={setName} />
      <Field label="Phone" placeholder="98XXXXXXXX" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      {error ? <Text style={{ fontSize: fontSize.sm, color: colors.danger }}>{error}</Text> : null}
      <Button label="Save supplier" onPress={submit} loading={createSupplier.isPending} disabled={name.trim().length < 2} />
    </Screen>
  );
}
