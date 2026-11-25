import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

type Props = {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
};

/** A titled white card section, used across dashboard and detail screens. */
export function SectionCard({ title, action, children }: Props) {
  return (
    <Card style={styles.card}>
      {title || action ? (
        <View style={styles.header}>
          {title ? <Text style={styles.title}>{title}</Text> : <View />}
          {action}
        </View>
      ) : null}
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  title: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold },
});
