import { useState } from 'react';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { SelectField } from '@/components/SelectField';
import { useSession } from '@/data/session';
import { colors, fontSize, spacing } from '@/theme/theme';

const CATEGORIES = ['Grocery / Kirana', 'Retail', 'Clothing', 'Electronics', 'Stationery', 'Services'];
const CURRENCIES = ['NPR — Nepalese Rupee', 'INR — Indian Rupee', 'USD — US Dollar'];

/** M26 · Add business */
export default function AddBusinessScreen() {
  const { createBusiness } = useSession();
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState('');
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await createBusiness({
        name: name.trim() || 'New Business',
        category: category.split(' / ')[0],
        address: location.trim() || undefined,
        currency: currency.split(' — ')[0],
      });
      router.dismissTo('/(tabs)');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScreenTitle title="Add another business" subtitle="Manage multiple businesses from one account" />

      <Field label="Business name" placeholder="Enter business name" value={name} onChangeText={setName} />
      <SelectField label="Business category" value={category} options={CATEGORIES} onChange={setCategory} />
      <Field label="Location" placeholder="Municipality, district" value={location} onChangeText={setLocation} />
      <SelectField label="Currency" value={currency} options={CURRENCIES} onChange={setCurrency} />

      <Button label="Create business" onPress={submit} loading={busy} disabled={name.trim().length < 2} />
      <Text style={{ fontSize: fontSize.xs, color: colors.textSubtle, paddingHorizontal: spacing.xs }}>
        Each business has separate records, settings, AI context and subscription.
      </Text>
    </Screen>
  );
}
