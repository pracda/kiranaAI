import { Redirect, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ColorValue, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { useSession } from '@/data/session';
import { colors, fontSize } from '@/theme/theme';

type IoniconName = keyof typeof Ionicons.glyphMap;

export default function TabsLayout() {
  const { status } = useSession();
  if (status === 'signedOut') return <Redirect href="/welcome" />;

  const icon = (name: IoniconName) =>
    ({ color, size }: { color: ColorValue; size: number }) => (
      <Ionicons name={name} color={color as string} size={size} />
    );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.background }}>
        <AppHeader />
      </SafeAreaView>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSubtle,
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            height: 64,
            paddingTop: 6,
            paddingBottom: 8,
          },
          tabBarLabelStyle: { fontSize: fontSize.xs },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home-outline') }} />
        <Tabs.Screen name="stock" options={{ title: 'Stock', tabBarIcon: icon('cube-outline') }} />
        <Tabs.Screen name="ai" options={{ title: 'Ask AI', tabBarIcon: icon('sparkles') }} />
        <Tabs.Screen name="ledger" options={{ title: 'Ledger', tabBarIcon: icon('book-outline') }} />
        <Tabs.Screen name="reports" options={{ title: 'Reports', tabBarIcon: icon('bar-chart-outline') }} />
      </Tabs>
    </View>
  );
}
