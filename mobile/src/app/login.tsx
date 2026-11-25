import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { OnboardingTop } from '@/components/OnboardingTop';
import { Screen } from '@/components/Screen';
import { ApiError } from '@/api/client';
import { useSession } from '@/data/session';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

/** Sign in with an existing account against the backend. */
export default function LoginScreen() {
  const { signInWithPassword } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      const { hasBusiness } = await signInWithPassword(email.trim(), password);
      router.replace(hasBusiness ? '/(tabs)' : '/setup');
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : 'Could not reach the server. Check your connection and try again.',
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
          <Text style={styles.h1}>Welcome back</Text>
          <Text style={styles.sub}>Sign in to your account</Text>
        </View>

        <View>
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
            placeholder="Your password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          label="Sign in"
          onPress={submit}
          loading={busy}
          disabled={!email.trim() || !password}
        />
        <Button label="Create an account instead" variant="ghost" onPress={() => router.replace('/register')} />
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
