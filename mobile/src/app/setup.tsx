import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { OnboardingTop } from '@/components/OnboardingTop';
import { Screen } from '@/components/Screen';
import { SelectField } from '@/components/SelectField';
import { useSession } from '@/data/session';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

const CATEGORIES = ['Grocery / Kirana', 'Retail', 'Clothing', 'Electronics', 'Stationery', 'Services'];
const LANGUAGES = ['Nepali + English', 'Nepali', 'English'];

/** M04 · Business setup */
export default function SetupScreen() {
  const params = useLocalSearchParams<{ fullName?: string; email?: string; phone?: string }>();
  const { addBusiness, signIn } = useSession();

  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState('');
  const [language, setLanguage] = useState(LANGUAGES[0]);

  const submit = () => {
    addBusiness({
      name: name.trim() || 'My Business',
      category: category.split(' / ')[0],
      location: location.trim() || 'Kathmandu',
      currency: 'NPR',
    });
    signIn({
      fullName: params.fullName || 'Shop Owner',
      email: params.email,
      phone: params.phone,
    });
    router.replace('/(tabs)');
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
          <SelectField label="Preferred language" value={language} options={LANGUAGES} onChange={setLanguage} />
        </View>

        <Button label="Create my business" onPress={submit} disabled={name.trim().length < 2} />
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  h1: { fontSize: fontSize.xxl, color: colors.text, fontWeight: fontWeight.bold },
  sub: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing.xs },
});
