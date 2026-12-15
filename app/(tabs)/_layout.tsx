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
          height: 64 + insets.bottom,
          paddingBottom: insets.bottom,
        },

        // Push the icon and label toward the bottom of the bar.
        tabBarItemStyle: {
          justifyContent: 'flex-end',
          paddingBottom: 8,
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
              size={21}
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
              size={21}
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
              size={21}
              color={resolveColor(color)}
            />
          ),
        }}
      />
    </Tabs>
  );
}