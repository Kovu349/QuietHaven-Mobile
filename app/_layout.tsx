import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SavedLocationsProvider } from '../hooks/SavedLocationsProvider';
import { ThemeProvider } from '../hooks/ThemeProvider';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SavedLocationsProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="location/[id]"
              options={{ headerShown: false }}
            />
          </Stack>
        </SavedLocationsProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
