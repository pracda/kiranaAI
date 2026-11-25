import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fontSize, fontWeight, radius, spacing } from '@/theme/theme';

type Tone = 'neutral' | 'primary' | 'warning' | 'danger';

type Props = {
  label: string;
  selected?: boolean;
  tone?: Tone;
  onPress?: () => void;
};

export function Chip({ label, selected, tone = 'neutral', onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && toneSelected[tone]]}
      accessibilityRole="button"
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  label: { fontSize: fontSize.sm, color: colors.textMuted, fontWeight: fontWeight.medium },
  labelSelected: { color: colors.primaryDark, fontWeight: fontWeight.semibold },
});

const toneSelected = StyleSheet.create({
  neutral: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  primary: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  warning: { borderColor: colors.warning, backgroundColor: colors.warningTint },
  danger: { borderColor: colors.danger, backgroundColor: colors.dangerTint },
});
