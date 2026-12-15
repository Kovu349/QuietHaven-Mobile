import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { Fonts } from '../../constants/Typography';
import { useTheme } from '../../hooks/useTheme';

export default function TabLayout() {
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: theme.brand,
        tabBarInactiveTintColor: theme.subtext,

        // Let React Navigation apply the device safe-area insets. Setting a
        // fixed height/padding here is what broke the tab bar on notched
        // devices.
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopWidth: 1,
          borderTopColor: theme.border,
        },

        tabBarLabelStyle: {
          fontFamily: Fonts.semibold,
          fontSize: 12,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color }) => (
            <Ionicons
              name="compass-outline"
              size={24}
              color={color == null || typeof color === 'number' ? theme.subtext : color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarIcon: ({ color }) => (
            <Ionicons
              name="bookmark-outline"
              size={24}
              color={color == null || typeof color === 'number' ? theme.subtext : color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color }) => (
            <Ionicons
              name="ellipsis-horizontal-outline"
              size={24}
              color={color == null || typeof color === 'number' ? theme.subtext : color}
            />
          ),
        }}
      />
    </Tabs>
  );
}