import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, Text, View } from 'react-native';
import { BrandMark } from './BrandMark';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

export function OnboardingTop() {
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.row}>
        <BrandMark size={32} />
        <Text style={styles.brand}>kiranaAI</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: colors.background },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  brand: { fontSize: fontSize.md, color: colors.text, fontWeight: fontWeight.bold },
});
