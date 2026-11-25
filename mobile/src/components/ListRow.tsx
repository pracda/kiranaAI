import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

type Tone = 'default' | 'muted' | 'warning' | 'danger' | 'success';

const toneColor: Record<Tone, string> = {
  default: colors.amount,
  muted: colors.textMuted,
  warning: colors.warning,
  danger: colors.danger,
  success: colors.success,
};

type Props = {
  title: string;
  subtitle?: string;
  subtitleTone?: Tone;
  value?: string;
  valueTone?: Tone;
  valueCaption?: string;
  onPress?: () => void;
  last?: boolean;
};

/** The repeated "label on the left, amount on the right" list item in the prototype. */
export function ListRow({
  title,
  subtitle,
  subtitleTone = 'muted',
  value,
  valueTone = 'default',
  valueCaption,
  onPress,
  last,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && onPress && styles.pressed]}
    >
      <View style={styles.left}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: toneColor[subtitleTone] }]}>{subtitle}</Text>
        ) : null}
      </View>
      {value ? (
        <View style={styles.right}>
          <Text style={[styles.value, { color: toneColor[valueTone] }]}>{value}</Text>
          {valueCaption ? <Text style={styles.valueCaption}>{valueCaption}</Text> : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  pressed: { opacity: 0.6 },
  left: { flex: 1 },
  right: { alignItems: 'flex-end' },
  title: { fontSize: fontSize.md, color: colors.text, fontWeight: fontWeight.medium },
  subtitle: { fontSize: fontSize.sm, marginTop: 2 },
  value: { fontSize: fontSize.md, fontWeight: fontWeight.bold },
  valueCaption: { fontSize: fontSize.xs, color: colors.textSubtle, marginTop: 2 },
});
