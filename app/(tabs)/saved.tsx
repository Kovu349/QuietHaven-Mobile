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

import { Icon } from '../../components/Icon';
import { LocationCard } from '../../components/LocationCard';
import { Fonts } from '../../constants/Typography';
import { locations } from '../../data/locations';
import { useSavedLocations } from '../../hooks/SavedLocationsProvider';
import { useTheme } from '../../hooks/useTheme';

export default function SavedScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { saved, savedVersions, toggleSaved } = useSavedLocations();

  const savedLocations = saved.flatMap((id) => {
    const location = locations.find((item) => item.id === id);
    return location ? [location] : [];
  });

  const updatedCount = savedLocations.filter(
    (location) =>
      savedVersions[location.id] !== undefined &&
      savedVersions[location.id] !== location.lastVerified
  ).length;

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

          {updatedCount > 0 && (
            <View
              style={[
                styles.updateBanner,
                {
                  backgroundColor: theme.amberSoft,
                  borderColor: theme.amber,
                },
              ]}
            >
              <Icon name="clock" size={13} color={theme.amber} />
              <Text style={[styles.updateText, { color: theme.amber }]}>
                {updatedCount === 1
                  ? 'One saved place has new details.'
                  : `${updatedCount} saved places have new details.`}
              </Text>
            </View>
          )}

          {savedLocations.map((location) => (
            <LocationCard
              key={location.id}
              location={location}
              saved
              onToggleSaved={() =>
                toggleSaved(location.id, location.lastVerified)
              }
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
            <Icon name="bookmark" size={24} color={theme.brand} />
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

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Why save?
        </Text>
      </View>
      <View
        style={[
          styles.whyCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.whyText, { color: theme.subtext }]}>
          Saved places stay on this device and will show when their
          details change. No account needed.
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
    fontFamily: Fonts.displayBold,
    fontSize: 33,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 14.9,
    lineHeight: 21.6,
    marginTop: 6,
    marginBottom: 17,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 23,
    marginBottom: 11,
  },
  sectionTitle: {
    fontFamily: Fonts.displayBold,
    fontSize: 18.7,
    letterSpacing: -0.2,
  },
  count: {
    fontFamily: Fonts.semibold,
    fontSize: 11.6,
  },
  empty: {
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 34,
    paddingHorizontal: 18,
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
    fontFamily: Fonts.bold,
    fontSize: 15.4,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 12.7,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 16,
  },
  emptyButton: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
  },
  emptyButtonText: {
    fontFamily: Fonts.bold,
    fontSize: 13.2,
  },
  updateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 10,
  },
  updateText: {
    flex: 1,
    fontFamily: Fonts.semibold,
    fontSize: 12.1,
    lineHeight: 16.5,
  },
  whyCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  whyText: {
    fontFamily: Fonts.body,
    fontSize: 13.8,
    lineHeight: 21.3,
  },
});
