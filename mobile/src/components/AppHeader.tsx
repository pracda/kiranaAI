import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BrandMark } from './BrandMark';
import { useSession } from '@/data/session';
import { colors, fontSize, fontWeight, radius, spacing } from '@/theme/theme';

export function AppHeader() {
  const { currentBusiness } = useSession();
  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <BrandMark />
        <View style={styles.titleCol}>
          <Text style={styles.brand}>kiranaAI</Text>
          <Text style={styles.sub} numberOfLines={1}>
            {currentBusiness
              ? `${currentBusiness.name} · ${currentBusiness.location}`
              : 'Select a business'}
          </Text>
        </View>
      </View>
      <Pressable style={styles.switch} onPress={() => router.push('/switch')} accessibilityRole="button">
        <Text style={styles.switchText}>Switch</Text>
        <Ionicons name="chevron-down" size={14} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  titleCol: { flex: 1 },
  brand: { fontSize: fontSize.md, color: colors.text, fontWeight: fontWeight.bold },
  sub: { fontSize: fontSize.sm, color: colors.textMuted },
  switch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
  },
  switchText: { fontSize: fontSize.sm, color: colors.text, fontWeight: fontWeight.medium },
});
