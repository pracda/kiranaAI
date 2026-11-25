import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { notifications } from '@/data/mockData';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

const tone: Record<string, string> = {
  low_stock: colors.warning,
  payment: colors.danger,
  summary: colors.info,
  task: colors.warning,
  subscription: colors.primary,
};

/** M23 · Notifications */
export default function NotificationsScreen() {
  return (
    <Screen>
      <ScreenTitle title="Notifications" subtitle="Important updates for your business" />
      <Card>
        {notifications.map((n, i) => (
          <View key={n.id} style={[styles.row, i < notifications.length - 1 && styles.divider]}>
            <Text style={[styles.label, { color: tone[n.kind] ?? colors.text }]}>{n.title}</Text>
            <Text style={styles.detail}>{n.detail}</Text>
          </View>
        ))}
      </Card>
      <Button label="Mark all as read" variant="secondary" onPress={() => {}} />
    </Screen>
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
  label: { fontSize: fontSize.md, fontWeight: fontWeight.medium, flexShrink: 0 },
  detail: { fontSize: fontSize.sm, color: colors.text, fontWeight: fontWeight.semibold, flex: 1, textAlign: 'right' },
});
