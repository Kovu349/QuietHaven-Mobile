import { Ionicons } from '@expo/vector-icons';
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

import { LocationCard } from '../../components/LocationCard';
import { locations } from '../../data/locations';
import { useSavedLocations } from '../../hooks/SavedLocationsProvider';
import { useTheme } from '../../hooks/useTheme';

export default function SavedScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { saved, toggleSaved } = useSavedLocations();

  const savedLocations = saved.flatMap((id) => {
    const location = locations.find((item) => item.id === id);
    return location ? [location] : [];
  });

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 32,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: theme.text }]}>
        Saved
      </Text>
      <Text style={[styles.subtitle, { color: theme.subtext }]}>
        Places you want to come back to.
      </Text>

      {savedLocations.length > 0 ? (
        <>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Your places
            </Text>
            <Text style={[styles.count, { color: theme.subtext }]}>
              {savedLocations.length}
            </Text>
          </View>

          {savedLocations.map((location) => (
            <LocationCard
              key={location.id}
              location={location}
              saved
              onToggleSaved={() => toggleSaved(location.id)}
              onPress={() => router.push(`/location/${location.id}`)}
            />
          ))}
        </>
      ) : (
        <View
          style={[
            styles.empty,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.emptyIcon,
              { backgroundColor: theme.brandSoft },
            ]}
          >
            <Ionicons
              name="bookmark-outline"
              size={24}
              color={theme.brand}
            />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            Nothing saved yet
          </Text>
          <Text style={[styles.emptyText, { color: theme.subtext }]}>
            Save a place from Discover to keep it here.
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.emptyButton,
              { backgroundColor: theme.brand },
            ]}
            onPress={() => router.push('/')}
          >
            <Text
              style={[
                styles.emptyButtonText,
                { color: theme.onBrand },
              ]}
            >
              Discover places
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View
        style={[
          styles.whyCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.whyTitle, { color: theme.text }]}>
          Why save?
        </Text>
        <Text style={[styles.whyText, { color: theme.subtext }]}>
          Saved places stay on this device. No account needed.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  count: {
    fontSize: 12,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 28,
    marginTop: 20,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 16,
  },
  emptyButton: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
  },
  emptyButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  whyCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginTop: 22,
  },
  whyTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  whyText: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
});
