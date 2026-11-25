import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

type Props = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
};

export function ScreenTitle({ title, subtitle, right }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.textCol}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <View>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  textCol: { flex: 1 },
  title: { fontSize: fontSize.xxl, color: colors.text, fontWeight: fontWeight.bold },
  subtitle: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 2 },
});
