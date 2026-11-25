import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, spacing } from '@/theme/theme';

type Props = {
  loading?: boolean;
  error?: boolean;
  empty?: boolean;
  emptyText?: string;
};

/** Renders a loading spinner, error, or empty message — or null when there's data. */
export function ListState({ loading, error, empty, emptyText = 'Nothing here yet.' }: Props) {
  if (loading) {
    return (
      <View style={styles.wrap}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.error}>Couldn't load this. Pull to retry or check your connection.</Text>
      </View>
    );
  }
  if (empty) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.empty}>{emptyText}</Text>
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: spacing.xxl, alignItems: 'center' },
  error: { fontSize: fontSize.sm, color: colors.danger, textAlign: 'center' },
  empty: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' },
});
