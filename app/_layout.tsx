import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BiometricGate } from '@/features/settings';
import { AutoSync } from '@/features/sync';
import { queryClient } from '@/services/query-client';
import { colors } from '@/shared/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <BiometricGate>
          <StatusBar style="dark" />
          <AutoSync />
          <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="transaction"
              options={{ title: 'Lançamento', presentation: 'modal' }}
            />
            <Stack.Screen name="account" options={{ title: 'Conta', presentation: 'modal' }} />
            <Stack.Screen name="invoice" options={{ title: 'Fatura do cartão' }} />
            <Stack.Screen name="categories" options={{ title: 'Categorias' }} />
            <Stack.Screen name="login" options={{ title: 'Entrar', presentation: 'modal' }} />
          </Stack>
        </BiometricGate>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
