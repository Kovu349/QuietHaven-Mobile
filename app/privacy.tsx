import { router } from 'expo-router';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../components/Icon';
import { privacyPolicy } from '../constants/Legal';
import { Fonts } from '../constants/Typography';
import { useTheme } from '../hooks/useTheme';

// Also served at /privacy, the URL App Store Connect asks for.
export default function PrivacyScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 32,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() =>
          router.canGoBack() ? router.back() : router.replace('/')
        }
        style={[
          styles.back,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Icon name="chevronLeft" size={20} color={theme.text} />
      </TouchableOpacity>

      {privacyPolicy.map((section, index) => (
        <View key={index} style={styles.section}>
          {section.heading ? (
            <Text style={[styles.heading, { color: theme.text }]}>
              {section.heading}
            </Text>
          ) : null}
          {section.text ? (
            <Text style={[styles.text, { color: theme.text }]}>
              {section.text}
            </Text>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  section: {
    marginBottom: 14,
  },
  heading: {
    fontFamily: Fonts.displayBold,
    fontSize: 20.9,
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  text: {
    fontFamily: Fonts.body,
    fontSize: 13.8,
    lineHeight: 20.6,
  },
});
