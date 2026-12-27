import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';

import { SavedLocationsProvider } from '../hooks/SavedLocationsProvider';
import { ThemeProvider } from '../hooks/ThemeProvider';

SplashScreen.preventAutoHideAsync().catch(() => {
  // The splash may already be hidden in development.
});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  // On the web, put the phone-width column on a soft backdrop.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.body.style.backgroundColor = '#EFEFEC';
  }, []);

  // Count app opens after the initial page work has settled. Analytics is
  // nonessential and should not compete with the first render.
  useEffect(() => {
    const timeout = setTimeout(() => {
      void import('../lib/events').then(({ logEvent }) => {
        logEvent('app_open');
      });
    }, 3000);

    return () => clearTimeout(timeout);
  }, []);

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SavedLocationsProvider>
          <View style={styles.root}>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen
                name="location/[id]"
                options={{ headerShown: false }}
              />
            </Stack>
          </View>
        </SavedLocationsProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    ...Platform.select({
      // The layout is designed for a phone. On the web, keep it in a
      // centered phone-width column instead of stretching across a
      // desktop window.
      web: {
        width: '100%',
        maxWidth: 440,
        marginHorizontal: 'auto',
        backgroundColor: '#FFFFFF',
        shadowColor: '#202A2E',
        shadowOpacity: 0.16,
        shadowRadius: 26,
        shadowOffset: { width: 0, height: 10 },
      },
    }),
  },
});
