import { StyleSheet, Text, View } from 'react-native';
import { colors, fontWeight, radius } from '@/theme/theme';

type Props = { size?: number };

/** The green rounded-square app logo tile. */
export function BrandMark({ size = 36 }: Props) {
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: radius.md }]}>
      <Text style={[styles.letter, { fontSize: size * 0.5 }]}>k</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  letter: { color: colors.onPrimary, fontWeight: fontWeight.bold },
});
