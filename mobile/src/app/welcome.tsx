import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { OnboardingTop } from '@/components/OnboardingTop';
import { Screen } from '@/components/Screen';
import { useSession } from '@/data/session';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

/** M02 · Welcome */
export default function WelcomeScreen() {
  const { continueDemo } = useSession();

  // "I already have an account" — for preview we enter directly; wire to the
  // backend login screen when running against a live server.
  const signInExisting = () => {
    continueDemo();
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.flex}>
      <OnboardingTop />
      <Screen>
        <View>
          <Text style={styles.h1}>Run your business with clarity</Text>
          <Text style={styles.sub}>Your personal AI business manager</Text>
        </View>

        <Card style={styles.hero}>
          <Ionicons name="sparkles" size={30} color={colors.text} />
          <Text style={styles.heroTitle}>A smarter way to manage your shop</Text>
          <Text style={styles.heroBody}>
            Track sales, stock, customers and credit — using voice or text.
          </Text>
        </Card>

        <Button label="Create an account" onPress={() => router.push('/register')} />
        <Button label="I already have an account" variant="secondary" onPress={signInExisting} />

        <Text style={styles.legal}>By continuing, you agree to our Terms and Privacy Policy.</Text>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  h1: { fontSize: fontSize.xxl, color: colors.text, fontWeight: fontWeight.bold },
  sub: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing.xs },
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl },
  heroTitle: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold, textAlign: 'center' },
  heroBody: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' },
  legal: { fontSize: fontSize.xs, color: colors.textSubtle, textAlign: 'center', marginTop: spacing.sm },
});
