import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { colors, fontSize, fontWeight, radius, spacing } from '@/theme/theme';

/** M25 · Subscription */
export default function SubscriptionScreen() {
  return (
    <Screen>
      <ScreenTitle title="Your plan" subtitle="Choose the right plan for your business" />

      <Card>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>CURRENT PLAN</Text>
        </View>
        <Text style={styles.planName}>Free</Text>
        <Text style={styles.price}>NPR 0</Text>
        <Text style={styles.planNote}>For getting started</Text>
        <View style={styles.rows}>
          <ListRow title="Businesses" value="1" />
          <ListRow title="Products" value="Up to 100" />
          <ListRow title="AI usage" value="Limited monthly" valueTone="warning" />
          <ListRow title="Reports" value="Basic" last />
        </View>
      </Card>

      <Card>
        <Text style={styles.tierName}>Basic</Text>
        <Text style={styles.tierPrice}>NPR — / month</Text>
        <Text style={styles.tierDesc}>More records, AI usage and reports. Pricing to be finalized.</Text>
        <Button label="Explore Basic" variant="secondary" size="sm" style={styles.tierBtn} onPress={() => {}} />
      </Card>

      <Card>
        <Text style={styles.tierName}>Pro</Text>
        <Text style={styles.tierPrice}>NPR — / month</Text>
        <Text style={styles.tierDesc}>Advanced business insights and higher usage limits.</Text>
        <Button label="Explore Pro" variant="secondary" size="sm" style={styles.tierBtn} onPress={() => {}} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryTint,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.sm,
    marginBottom: spacing.sm,
  },
  badgeText: { fontSize: fontSize.xs, color: colors.primaryDark, fontWeight: fontWeight.semibold, letterSpacing: 0.5 },
  planName: { fontSize: fontSize.xxl, color: colors.text, fontWeight: fontWeight.bold },
  price: { fontSize: fontSize.xl, color: colors.text, fontWeight: fontWeight.bold, marginTop: 2 },
  planNote: { fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.sm },
  rows: { marginTop: spacing.sm },
  tierName: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold },
  tierPrice: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold, marginTop: 2 },
  tierDesc: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing.xs },
  tierBtn: { alignSelf: 'flex-start', marginTop: spacing.md },
});
