import { Redirect, router } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { BrandMark } from '@/components/BrandMark';
import { Button } from '@/components/Button';
import { OnboardingTop } from '@/components/OnboardingTop';
import { useSession } from '@/data/session';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

/** M01 · Splash */
export default function SplashScreen() {
  const { status } = useSession();
  if (status === 'signedIn') return <Redirect href="/(tabs)" />;

  return (
    <View style={styles.flex}>
      <OnboardingTop />
      <View style={styles.center}>
        <BrandMark size={72} />
        <Text style={styles.title}>kiranaAI</Text>
        <Text style={styles.tagline}>Your business. Your assistant.</Text>
        {status === 'loading' ? (
          <ActivityIndicator color={colors.primary} style={styles.cta} />
        ) : (
          <Button label="Get started" onPress={() => router.push('/welcome')} style={styles.cta} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  title: { fontSize: fontSize.display, color: colors.text, fontWeight: fontWeight.bold, marginTop: spacing.sm },
  tagline: { fontSize: fontSize.md, color: colors.textMuted },
  cta: { marginTop: spacing.xl, minWidth: 180 },
});
