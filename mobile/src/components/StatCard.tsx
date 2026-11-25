import { StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

type Props = {
  label: string;
  value: string;
  caption?: string;
  captionTone?: 'muted' | 'success' | 'warning' | 'danger';
};

const captionColor = {
  muted: colors.textMuted,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
};

export function StatCard({ label, value, caption, captionTone = 'muted' }: Props) {
  return (
    <Card style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {caption ? (
        <Text style={[styles.caption, { color: captionColor[captionTone] }]}>{caption}</Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, padding: spacing.lg },
  label: { fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.xs },
  value: { fontSize: fontSize.xl, color: colors.text, fontWeight: fontWeight.bold },
  caption: { fontSize: fontSize.xs, marginTop: spacing.xs },
});
