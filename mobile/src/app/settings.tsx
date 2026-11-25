import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { useSession } from '@/data/session';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

type Item = { label: string; value: string; onPress?: () => void };

/** M24 · Settings */
export default function SettingsScreen() {
  const { signOut } = useSession();

  const items: Item[] = [
    { label: 'Business profile', value: 'Name, location, category' },
    { label: 'Language & region', value: 'Nepali · NPR · Asia/Kathmandu' },
    { label: 'Team & permissions', value: 'Owner access' },
    { label: 'AI preferences', value: 'Voice, language, confirmations' },
    { label: 'Notifications', value: 'Alerts and reminders', onPress: () => router.push('/notifications') },
    { label: 'Security', value: 'Password and sessions' },
    { label: 'Privacy & data', value: 'Export and deletion requests' },
    { label: 'Help & support', value: 'FAQs and contact' },
  ];

  return (
    <Screen>
      <ScreenTitle title="Settings" subtitle="Manage your account and business" />

      <Card padded={false}>
        {items.map((item, i) => (
          <Pressable
            key={item.label}
            style={[styles.row, i < items.length - 1 && styles.divider]}
            onPress={item.onPress}
          >
            <View style={styles.rowText}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.value}>{item.value}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
          </Pressable>
        ))}
      </Card>

      <Button label="Manage subscription" variant="secondary" onPress={() => router.push('/subscription')} />
      <Button label="Sign out" variant="ghost" onPress={() => { signOut(); router.replace('/welcome'); }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowText: { flex: 1 },
  label: { fontSize: fontSize.md, color: colors.text, fontWeight: fontWeight.medium },
  value: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 2 },
});
