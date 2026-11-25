import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { OnboardingTop } from '@/components/OnboardingTop';
import { Screen } from '@/components/Screen';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

/** M03 · Create account */
export default function RegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const canSubmit = fullName.trim().length > 1 && (phone.trim() || email.trim());

  const submit = () => {
    // Account verification happens server-side; for now continue to business setup.
    router.push({ pathname: '/setup', params: { fullName, email, phone } });
  };

  return (
    <View style={styles.flex}>
      <OnboardingTop />
      <Screen>
        <View>
          <Text style={styles.h1}>Create your account</Text>
          <Text style={styles.sub}>Start with your mobile number or email</Text>
        </View>

        <View>
          <Field label="Full name" placeholder="Your name" value={fullName} onChangeText={setFullName} />
          <Field
            label="Mobile number"
            placeholder="98XXXXXXXX"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <Field
            label="Email address"
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <Field
            label="Password"
            placeholder="Create a password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <Button label="Create account" onPress={submit} disabled={!canSubmit} />
        <Text style={styles.note}>We'll verify your contact details before account activation.</Text>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  h1: { fontSize: fontSize.xxl, color: colors.text, fontWeight: fontWeight.bold },
  sub: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing.xs },
  note: { fontSize: fontSize.xs, color: colors.textSubtle, marginTop: spacing.xs },
});
