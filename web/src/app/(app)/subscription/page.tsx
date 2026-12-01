"use client";

import { Button, Card, npr, PageTitle, StatusPill } from "@/components/ui";
import { Plan } from "@/lib/api";
import { usePlans, useSubscription, useUpgradePlan } from "@/lib/hooks";

const price = (p: Plan) => (p.priceAmount > 0 ? `${npr(p.priceAmount)} / month` : "Free");
const limit = (n: number) => (n < 0 ? "Unlimited" : `${n}`);

export default function SubscriptionPage() {
  const subscription = useSubscription();
  const plans = usePlans();
  const changePlan = useUpgradePlan();
  const currentCode = subscription.data?.plan?.code;

  return (
    <div>
      <PageTitle title="Your plan" subtitle="Choose the right plan for your business" />
      <div className="grid gap-4 sm:grid-cols-3">
        {(plans.data ?? []).map((plan) => {
          const isCurrent = plan.code === currentCode;
          return (
            <Card key={plan.code} className="flex flex-col p-5">
              {isCurrent ? (
                <div className="mb-2">
                  <StatusPill text={`CURRENT · ${subscription.data?.status ?? ""}`} tone="brand" />
                </div>
              ) : null}
              <div className="text-lg font-bold">{plan.name}</div>
              <div className="mt-1 text-xl font-bold">{price(plan)}</div>
              <ul className="mt-3 space-y-1 text-sm text-[var(--color-muted)]">
                <li>{limit(plan.productLimit)} products</li>
                <li>{limit(plan.staffLimit)} staff</li>
                <li>{limit(plan.aiMonthlyQuota)} AI messages / month</li>
              </ul>
              <div className="mt-auto pt-4">
                {!isCurrent ? (
                  <Button
                    variant={plan.priceAmount > 0 ? "primary" : "secondary"}
                    disabled={changePlan.isPending}
                    onClick={() => changePlan.mutate(plan.code)}
                    className="w-full"
                  >
                    {changePlan.isPending
                      ? "Processing…"
                      : plan.priceAmount > 0
                        ? `Upgrade to ${plan.name}`
                        : `Switch to ${plan.name}`}
                  </Button>
                ) : (
                  <span className="text-sm text-[var(--color-muted)]">Active plan</span>
                )}
              </div>
            </Card>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-[var(--color-subtle)]">
        Each business has its own subscription. Paid plans are collected through the payment
        gateway; upgrades apply as soon as payment is confirmed.
      </p>
    </div>
  );
}
