import { Archivo_400Regular } from '@expo-google-fonts/archivo/400Regular';
import { Archivo_600SemiBold } from '@expo-google-fonts/archivo/600SemiBold';
import { Archivo_800ExtraBold } from '@expo-google-fonts/archivo/800ExtraBold';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BiometricGate } from '@/features/settings';
import { AutoSync } from '@/features/sync';
import { queryClient } from '@/services/query-client';
import { colors, fonts } from '@/shared/theme';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Archivo_400Regular,
    Archivo_600SemiBold,
    Archivo_800ExtraBold,
  });
  // Se a fonte falhar, o app abre com a do sistema em vez de ficar travado.
  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <BiometricGate>
          {/* Todo topo do app é "Noite". */}
          <StatusBar style="light" />
          <AutoSync />
          <Stack
            screenOptions={{
              contentStyle: { backgroundColor: colors.background },
              headerStyle: { backgroundColor: colors.night },
              headerTintColor: colors.onNight,
              headerTitleStyle: { fontFamily: fonts.extrabold },
              headerShadowVisible: false,
              // Só a seta: o texto padrão seria o nome da rota anterior, "(tabs)".
              headerBackButtonDisplayMode: 'minimal',
            }}
          >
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
