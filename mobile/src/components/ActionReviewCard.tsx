import { StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { colors, fontSize, fontWeight, radius, spacing } from '@/theme/theme';

export type ActionReview = {
  title: string;
  rows: { label: string; value: string }[];
  note?: string;
};

type Status = 'pending' | 'confirmed' | 'cancelled';

type Props = {
  action: ActionReview;
  status: Status;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * The human-in-the-loop write-action preview from the PRD: a readable summary of
 * exactly what will change, requiring explicit confirmation before execution.
 */
export function ActionReviewCard({ action, status, onConfirm, onCancel }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Review action</Text>
        <View style={[styles.chip, status !== 'pending' && styles.chipDone]}>
          <Text style={[styles.chipText, status !== 'pending' && styles.chipTextDone]}>
            {status === 'pending' ? 'Needs approval' : status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
          </Text>
        </View>
      </View>

      <Text style={styles.action}>{action.title}</Text>

      {action.rows.map((r, i) => (
        <View key={r.label} style={[styles.row, i < action.rows.length - 1 && styles.divider]}>
          <Text style={styles.rowLabel}>{r.label}</Text>
          <Text style={styles.rowValue}>{r.value}</Text>
        </View>
      ))}

      {action.note ? <Text style={styles.note}>{action.note}</Text> : null}

      {status === 'pending' ? (
        <View style={styles.actions}>
          <Button label="Confirm sale" size="sm" onPress={onConfirm} style={styles.confirmBtn} />
          <Button label="Cancel" size="sm" variant="secondary" onPress={onCancel} />
        </View>
      ) : (
        <Text style={[styles.outcome, status === 'confirmed' ? styles.outcomeOk : styles.outcomeCancel]}>
          {status === 'confirmed'
            ? '✓ Sale recorded. Sales, inventory and credit updated.'
            : 'Action cancelled. Nothing was changed.'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  title: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  chipDone: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  chipText: { fontSize: fontSize.xs, color: colors.textMuted, fontWeight: fontWeight.medium },
  chipTextDone: { color: colors.primaryDark },
  action: { fontSize: fontSize.md, color: colors.text, fontWeight: fontWeight.semibold, marginBottom: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: fontSize.md, color: colors.textMuted },
  rowValue: { fontSize: fontSize.md, color: colors.text, fontWeight: fontWeight.semibold },
  note: { fontSize: fontSize.sm, color: colors.warning, marginTop: spacing.sm, marginBottom: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  confirmBtn: { flex: 1 },
  outcome: { fontSize: fontSize.sm, marginTop: spacing.md, fontWeight: fontWeight.medium },
  outcomeOk: { color: colors.success },
  outcomeCancel: { color: colors.textMuted },
});
