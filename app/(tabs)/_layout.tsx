import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { TabBar } from '@/shared/components';
import { colors } from '@/shared/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** `icon` é a versão preenchida; a aba inativa usa a de contorno. */
const TABS = [
  { name: 'index', title: 'Resumo', icon: 'home' },
  { name: 'transactions', title: 'Lançamentos', icon: 'list' },
  { name: 'accounts', title: 'Contas', icon: 'wallet' },
  { name: 'budgets', title: 'Orçamentos', icon: 'speedometer' },
  { name: 'reports', title: 'Relatórios', icon: 'bar-chart' },
] as const;

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={(focused ? tab.icon : `${tab.icon}-outline`) as IconName}
                size={size}
                color={color as string}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
