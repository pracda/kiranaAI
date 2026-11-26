import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListState } from '@/components/ListState';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { ApiPlan } from '@/api/subscriptionApi';
import { useChangePlan, usePlans, useSubscription } from '@/data/hooks';
import { formatNpr } from '@/theme/format';
import { colors, fontSize, fontWeight, radius, spacing } from '@/theme/theme';

function priceLabel(plan: ApiPlan): string {
  return plan.priceAmount > 0 ? `${formatNpr(plan.priceAmount)} / month` : 'Free';
}

/** M25 · Subscription */
export default function SubscriptionScreen() {
  const { data: subscription, isLoading } = useSubscription();
  const { data: plans } = usePlans();
  const changePlan = useChangePlan();

  const currentCode = subscription?.plan?.code;

  return (
    <Screen>
      <ScreenTitle title="Your plan" subtitle="Choose the right plan for your business" />
      <ListState loading={isLoading && !subscription} />

      {(plans ?? []).map((plan) => {
        const isCurrent = plan.code === currentCode;
        return (
          <Card key={plan.code}>
            {isCurrent ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  CURRENT PLAN{subscription?.status ? ` · ${subscription.status}` : ''}
                </Text>
              </View>
            ) : null}
            <Text style={styles.planName}>{plan.name}</Text>
            <Text style={styles.price}>{priceLabel(plan)}</Text>
            {!isCurrent ? (
              <Button
                label={`Switch to ${plan.name}`}
                variant="secondary"
                size="sm"
                style={styles.btn}
                loading={changePlan.isPending}
                onPress={() => changePlan.mutate(plan.code)}
              />
            ) : null}
          </Card>
        );
      })}

      <Text style={styles.note}>
        Each business has its own subscription. Billing collection is set up separately.
      </Text>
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
  planName: { fontSize: fontSize.xl, color: colors.text, fontWeight: fontWeight.bold },
  price: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold, marginTop: 2 },
  btn: { alignSelf: 'flex-start', marginTop: spacing.md },
  note: { fontSize: fontSize.xs, color: colors.textSubtle, textAlign: 'center', marginTop: spacing.sm },
});
