import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from '@/data/session';
import { queryClient } from '@/data/queryClient';
import { colors, fontSize, fontWeight } from '@/theme/theme';

/** Routes that push over the tabs with a themed native header (back + title). */
const DETAIL_SCREENS: { name: string; title: string }[] = [
  { name: 'history', title: 'Conversation history' },
  { name: 'product/[id]', title: 'Product details' },
  { name: 'product/new', title: 'Add product' },
  { name: 'movement', title: 'Stock movement' },
  { name: 'customers', title: 'Customers' },
  { name: 'customer/[id]', title: 'Customer profile' },
  { name: 'customer/new', title: 'Add customer' },
  { name: 'sale/new', title: 'Create sale' },
  { name: 'purchases', title: 'Purchases' },
  { name: 'purchase/new', title: 'Record purchase' },
  { name: 'suppliers', title: 'Suppliers' },
  { name: 'supplier/new', title: 'Add supplier' },
  { name: 'expense/new', title: 'Add expense' },
  { name: 'tasks', title: 'Tasks' },
  { name: 'task/new', title: 'Add task' },
  { name: 'notifications', title: 'Notifications' },
  { name: 'settings', title: 'Settings' },
  { name: 'subscription', title: 'Subscription' },
  { name: 'add-business', title: 'Add business' },
];

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            headerStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
            headerTintColor: colors.primary,
            headerTitleStyle: {
              color: colors.text,
              fontWeight: fontWeight.bold,
              fontSize: fontSize.lg,
            },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="switch" options={{ presentation: 'card' }} />
          {DETAIL_SCREENS.map((s) => (
            <Stack.Screen key={s.name} name={s.name} options={{ headerShown: true, title: s.title }} />
          ))}
        </Stack>
        </SessionProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
