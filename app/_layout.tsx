import { Archivo_400Regular } from '@expo-google-fonts/archivo/400Regular';
import { Archivo_600SemiBold } from '@expo-google-fonts/archivo/600SemiBold';
import { Archivo_800ExtraBold } from '@expo-google-fonts/archivo/800ExtraBold';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '@/features/auth';
import { BiometricGate, useSettingsStore } from '@/features/settings';
import { AutoSync } from '@/features/sync';
import { queryClient } from '@/services/query-client';
import { useHydrated } from '@/shared/hooks/use-hydrated';
import { colors, fonts } from '@/shared/theme';

// A splash fica na tela até o app saber para onde ir, e por pelo menos 2 segundos.
void SplashScreen.preventAutoHideAsync();
const SPLASH_MS = 2000;
const startedAt = Date.now();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Archivo_400Regular,
    Archivo_600SemiBold,
    Archivo_800ExtraBold,
  });
  const authReady = useHydrated(useAuthStore);
  const settingsReady = useHydrated(useSettingsStore);
  const loggedIn = useAuthStore((s) => s.token !== null);
  const withoutAccount = useSettingsStore((s) => s.withoutAccount);
  const setWithoutAccount = useSettingsStore((s) => s.setWithoutAccount);
  const entered = loggedIn || withoutAccount;

  // Se a fonte falhar, o app abre com a do sistema em vez de ficar travado.
  const ready = (fontsLoaded || !!fontError) && authReady && settingsReady;

  useEffect(() => {
    if (!ready) return;
    // Conta desde a abertura: o tempo de carregar já faz parte dos 2 segundos.
    const remaining = Math.max(0, SPLASH_MS - (Date.now() - startedAt));
    const timer = setTimeout(() => void SplashScreen.hideAsync(), remaining);
    return () => clearTimeout(timer);
  }, [ready]);

  // Quem entrou numa conta volta a ver a tela de login se a sessão acabar.
  useEffect(() => {
    if (loggedIn && withoutAccount) setWithoutAccount(false);
  }, [loggedIn, withoutAccount, setWithoutAccount]);

  if (!ready) return null;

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
              // Na versão instalada, quem manda no relógio e na bateria é a navegação.
              statusBarStyle: 'light',
              // Só a seta: o texto padrão seria o nome da rota anterior, "(tabs)".
              headerBackButtonDisplayMode: 'minimal',
            }}
          >
            <Stack.Protected guard={entered}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="transaction"
                options={{ title: 'Lançamento', presentation: 'modal' }}
              />
              <Stack.Screen name="account" options={{ title: 'Conta', presentation: 'modal' }} />
              <Stack.Screen name="invoice" options={{ title: 'Fatura do cartão' }} />
              <Stack.Screen name="categories" options={{ title: 'Categorias' }} />
              <Stack.Screen name="login" options={{ title: 'Entrar', presentation: 'modal' }} />
            </Stack.Protected>
            <Stack.Protected guard={!entered}>
              <Stack.Screen name="welcome" options={{ headerShown: false }} />
            </Stack.Protected>
          </Stack>
        </BiometricGate>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
