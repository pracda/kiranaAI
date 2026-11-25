import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { OnboardingTop } from '@/components/OnboardingTop';
import { Screen } from '@/components/Screen';
import { SelectField } from '@/components/SelectField';
import { ApiError } from '@/api/client';
import { useSession } from '@/data/session';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

const CATEGORIES = ['Grocery / Kirana', 'Retail', 'Clothing', 'Electronics', 'Stationery', 'Services'];
const LANGUAGES: { label: string; code: string }[] = [
  { label: 'Nepali + English', code: 'ne-en' },
  { label: 'Nepali', code: 'ne' },
  { label: 'English', code: 'en' },
];

/** M04 · Business setup */
export default function SetupScreen() {
  const { createBusiness } = useSession();
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState('');
  const [language, setLanguage] = useState(LANGUAGES[0].label);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      await createBusiness({
        name: name.trim(),
        category: category.split(' / ')[0],
        address: location.trim() || undefined,
        currency: 'NPR',
        language: LANGUAGES.find((l) => l.label === language)?.code ?? 'ne-en',
      });
      router.replace('/(tabs)');
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : 'Could not create the business. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.flex}>
      <OnboardingTop />
      <Screen>
        <View>
          <Text style={styles.h1}>Set up your business</Text>
          <Text style={styles.sub}>Tell us a little about your business</Text>
        </View>

        <View>
          <Field label="Business name" placeholder="e.g. Mero Kirana" value={name} onChangeText={setName} />
          <SelectField label="Business category" value={category} options={CATEGORIES} onChange={setCategory} />
          <Field
            label="Location"
            placeholder="Municipality, district"
            value={location}
            onChangeText={setLocation}
          />
          <SelectField
            label="Preferred language"
            value={language}
            options={LANGUAGES.map((l) => l.label)}
            onChange={setLanguage}
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button label="Create my business" onPress={submit} loading={busy} disabled={name.trim().length < 2} />
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  h1: { fontSize: fontSize.xxl, color: colors.text, fontWeight: fontWeight.bold },
  sub: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing.xs },
  error: { fontSize: fontSize.sm, color: colors.danger },
});
