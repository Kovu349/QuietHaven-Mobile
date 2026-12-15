import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../../components/Icon';
import { Fonts } from '../../constants/Typography';
import { useTheme } from '../../hooks/useTheme';

export default function TabLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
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
          height: 58 + insets.bottom,
          paddingBottom: Math.max(insets.bottom - 24, 0),
        },

        // Push the icon and label to the bottom of the bar, with no gap
        // between the icon and its label.
        tabBarItemStyle: {
          justifyContent: 'flex-end',
        },
        tabBarIconStyle: {
          marginBottom: -4,
        },

        tabBarLabelStyle: {
          fontFamily: Fonts.semibold,
          fontSize: 11.6,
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
          title: 'Settings',
          tabBarIcon: ({ color }) => (
            <Icon
              name="settings"
              size={24}
              color={resolveColor(color)}
            />
          ),
        }}
      />
    </Tabs>
  );
}