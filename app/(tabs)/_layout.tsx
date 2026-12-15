import { Tabs } from 'expo-router';
import { Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../../components/Icon';
import { Fonts } from '../../constants/Typography';
import { useTheme } from '../../hooks/useTheme';

export default function TabLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const resolveColor = (color: unknown) =>
    typeof color === 'string' ? color : theme.subtext;

  // Keep the bar 68px tall on devices without a bottom inset (matching the
  // mockup), and give notched/gesture devices enough clearance above the home
  // indicator while keeping the icon and label pushed down in the bar.
  const bottomPadding =
    insets.bottom > 0 ? Math.max(insets.bottom - 14, 14) : 11;
  const tabBarHeight = Math.max(48 + insets.bottom, 68);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: theme.brand,
        tabBarInactiveTintColor: theme.subtext,

        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          height: tabBarHeight,
          paddingBottom: bottomPadding,
        },

        // React Navigation's BottomTabItem pins its inner button to flex-start
        // with padding: 5, ignoring tabBarItemStyle alignment. Override the
        // button style so icon + label sit at the bottom of the content area
        // like the mockup.
        tabBarButton: ({
          style,
          children,
          onPress,
          onLongPress,
          testID,
          'aria-label': ariaLabel,
          'aria-selected': ariaSelected,
          role,
          android_ripple,
        }) => (
          <Pressable
            onPress={onPress}
            onLongPress={onLongPress}
            testID={testID}
            aria-label={ariaLabel}
            aria-selected={ariaSelected}
            role={role}
            android_ripple={android_ripple}
            style={[
              style,
              {
                justifyContent: 'flex-end',
                paddingTop: 0,
                paddingBottom: 0,
              },
            ]}
          >
            {children}
          </Pressable>
        ),
        tabBarIconStyle: {
          height: 24,
          marginBottom: 4,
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
