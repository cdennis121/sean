import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { theme } from '@/src/constants/theme';

function TabIcon({ ios, android, web, color }: { ios: string; android: string; web: string; color: string }) {
  return <SymbolView name={{ ios, android, web }} tintColor={color} size={22} />;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 68,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => (
            <TabIcon ios="house.fill" android="home" web="home" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="log-food"
        options={{
          title: 'Log Food',
          tabBarIcon: ({ color }) => (
            <TabIcon ios="plus.circle.fill" android="add_circle" web="add" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color }) => (
            <TabIcon ios="clock.arrow.circlepath" android="history" web="history" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="coach"
        options={{
          title: 'AI Coach',
          tabBarIcon: ({ color }) => (
            <TabIcon ios="sparkles" android="auto_awesome" web="auto_awesome" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => (
            <TabIcon
              ios="slider.horizontal.3"
              android="tune"
              web="tune"
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
