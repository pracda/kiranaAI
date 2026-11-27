import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { ApiError } from '@/api/client';
import { useCreateCustomer } from '@/data/hooks';
import { colors, fontSize, spacing } from '@/theme/theme';

/** Create a customer */
export default function NewCustomerScreen() {
  const createCustomer = useCreateCustomer();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    try {
      await createCustomer.mutateAsync({ name: name.trim(), phone: phone.trim() || undefined, location: location.trim() || undefined });
      router.back();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save the customer.');
    }
  };

  return (
    <Screen>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm }}>
        Add someone who buys from you
      </Text>
      <Field label="Name" placeholder="Customer name" value={name} onChangeText={setName} />
      <Field label="Phone" placeholder="98XXXXXXXX" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <Field label="Location" placeholder="Optional" value={location} onChangeText={setLocation} />
      {error ? <Text style={{ fontSize: fontSize.sm, color: colors.danger }}>{error}</Text> : null}
      <Button label="Save customer" onPress={submit} loading={createCustomer.isPending} disabled={name.trim().length < 2} />
    </Screen>
  );
}
