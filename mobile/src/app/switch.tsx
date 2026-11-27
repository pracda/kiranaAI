import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { useSession } from '@/data/session';
import { colors, fontSize, fontWeight, spacing } from '@/theme/theme';

/** M05 · Business switcher */
export default function SwitchScreen() {
  const { businesses, selectBusiness, status } = useSession();
  const restoring = status === 'loading';

  const open = (id: string) => {
    selectBusiness(id);
    router.dismissTo('/(tabs)');
  };

  return (
    <View style={styles.flex}>
      <SafeAreaView edges={['top']} style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.close}>
          <Ionicons name="close" size={22} color={colors.text} />
        </Pressable>
      </SafeAreaView>
      <Screen>
        <ScreenTitle title="Your businesses" subtitle="Choose which business to manage" />

        {restoring ? <ActivityIndicator color={colors.primary} style={{ marginVertical: spacing.xxl }} /> : null}

        {businesses.map((b) => (
          <Card key={b.id} style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.name}>{b.name}</Text>
              <Text style={styles.meta}>
                {b.category} · {b.location}
              </Text>
            </View>
            <Button label="Open" variant="secondary" size="sm" onPress={() => open(b.id)} />
          </Card>
        ))}

        {!restoring ? (
          <Card style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.name}>New business</Text>
              <Text style={styles.meta}>Add another business</Text>
            </View>
            <Button label="+ Add" variant="secondary" size="sm" onPress={() => router.push('/add-business')} />
          </Card>
        ) : null}
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  topBar: { backgroundColor: colors.background, alignItems: 'flex-end', paddingHorizontal: spacing.lg },
  close: { padding: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  rowText: { flex: 1 },
  name: { fontSize: fontSize.lg, color: colors.text, fontWeight: fontWeight.bold },
  meta: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 2 },
});
