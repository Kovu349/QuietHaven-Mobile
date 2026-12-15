import { Tabs } from 'expo-router';

import { Icon } from '../../components/Icon';
import { Fonts } from '../../constants/Typography';
import { useTheme } from '../../hooks/useTheme';

export default function TabLayout() {
  const theme = useTheme();
  const resolveColor = (color: unknown) =>
    typeof color === 'string' ? color : theme.subtext;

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
            <Icon
              name="compass"
              size={24}
              color={resolveColor(color)}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarIcon: ({ color }) => (
            <Icon
              name="bookmark"
              size={24}
              color={resolveColor(color)}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color }) => (
            <Icon
              name="more"
              size={24}
              color={resolveColor(color)}
            />
          ),
        }}
      />
    </Tabs>
  );
}