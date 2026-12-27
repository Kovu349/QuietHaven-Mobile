import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterChip } from '../../components/FilterChip';
import { Icon, type IconName } from '../../components/Icon';
import { LocationCard } from '../../components/LocationCard';
import { Fonts } from '../../constants/Typography';
import { locations } from '../../data/locations';
import type { Location } from '../../data/types';
import { useTheme } from '../../hooks/useTheme';
import {
  distanceInMiles,
  formatDistance,
  openStatusForLocation,
} from '../../lib/format';
import type { Coordinates } from '../../lib/format';
import { logEvent } from '../../lib/events';

const FindMySpace = React.lazy(() =>
  import('../../components/FindMySpace').then((module) => ({
    default: module.FindMySpace,
  }))
);

type Activity = {
  key: string;
  label: string;
  icon: IconName;
  matches: (location: Location) => boolean;
};

const activities: Activity[] = [
  {
    key: 'all',
    label: 'All',
    icon: 'compass',
    matches: () => true,
  },
  {
    key: 'quiet',
    label: 'Quiet study',
    icon: 'volume',
    matches: (location) =>
      location.category.includes('Library') ||
      location.amenities.studyRooms === true,
  },
  {
    key: 'work',
    label: 'Remote work',
    icon: 'laptop',
    matches: (location) =>
      location.amenities.wifi === true &&
      location.amenities.outlets === true,
  },
  {
    key: 'reading',
    label: 'Reading',
    icon: 'book',
    matches: (location) => location.amenities.seating === true,
  },
  {
    key: 'group',
    label: 'Group work',
    icon: 'users',
    matches: (location) => location.amenities.studyRooms === true,
  },
  {
    key: 'meeting',
    label: 'Meetings',
    icon: 'coffee',
    matches: (location) =>
      location.category === 'Coffee Shop' ||
      location.amenities.studyRooms === true,
  },
];

export default function DiscoverScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'browse' | 'find'>('browse');
  const [search, setSearch] = useState('');
  const [activeActivity, setActiveActivity] = useState('all');
  const [nearMe, setNearMe] = useState(false);
  const [userPosition, setUserPosition] =
    useState<Coordinates | null>(null);
  const [nearMeError, setNearMeError] = useState<string | null>(null);
  const [nearMeBlocked, setNearMeBlocked] = useState(false);
  const [locating, setLocating] = useState(false);

  const toggleNearMe = async () => {
    if (nearMe) {
      setNearMe(false);
      setNearMeError(null);
      return;
    }

    // Ignore extra taps while the phone is already finding us.
    if (locating) return;

    setNearMeError(null);
    setNearMeBlocked(false);
    setLocating(true);

    try {
      const ExpoLocation = await import('expo-location');
      const { status, canAskAgain } =
        await ExpoLocation.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setNearMeBlocked(!canAskAgain);
        setNearMeError(
          canAskAgain
            ? 'Turn on location access to sort by distance.'
            : 'Location is off for QuietHaven.'
        );
        return;
      }

      const position = await ExpoLocation.getCurrentPositionAsync({});
      setUserPosition({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      setNearMe(true);
      logEvent('near_me');
    } catch {
      setNearMeError('Could not get your location. Try again.');
    } finally {
      setLocating(false);
    }
  };

  const activity =
    activities.find((item) => item.key === activeActivity) ??
    activities[0];

  const searchText = search.trim().toLowerCase();

  const filteredLocations = locations.filter((location) => {
    if (!activity.matches(location)) return false;

    // Branch libraries are listed inside their college's main library,
    // but a search should still find them by name or address.
    if (location.parentSlug && searchText.length === 0) return false;
    if (searchText.length === 0) return true;

    return (
      location.name.toLowerCase().includes(searchText) ||
      location.category.toLowerCase().includes(searchText) ||
      location.address.toLowerCase().includes(searchText)
    );
  });

  // Distance is only known for locations with coordinates; unknown ones
  // sort last instead of disappearing.
  const listedLocations = filteredLocations.map((location) => ({
    location,
    distance:
      nearMe &&
      userPosition &&
      location.latitude != null &&
      location.longitude != null
        ? distanceInMiles(userPosition, {
            latitude: location.latitude,
            longitude: location.longitude,
          })
        : null,
    status: openStatusForLocation(location),
  }));

  // If everything is closed, show what opens soonest first.
  const allClosed =
    listedLocations.length > 0 &&
    listedLocations.every(({ status }) => status !== null && !status.open);

  listedLocations.sort((a, b) => {
    if (nearMe) return (a.distance ?? Infinity) - (b.distance ?? Infinity);
    if (allClosed) {
      return (
        (a.status?.opensInMinutes ?? Infinity) -
        (b.status?.opensInMinutes ?? Infinity)
      );
    }
    return 0;
  });

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text style={[styles.heading, { color: theme.text }]}>
            {mode === 'browse' ? 'Discover' : 'Find my space'}
          </Text>
          <Text
            style={[styles.introduction, { color: theme.subtext }]}
          >
            {mode === 'browse'
              ? "Find a space that fits what you're doing."
              : 'One session in DFW — confirmed details only.'}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.modeToggle,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: mode === 'browse' }}
          onPress={() => setMode('browse')}
          style={[
            styles.modeBtn,
            mode === 'browse' && { backgroundColor: theme.brand },
          ]}
        >
          <Icon
            name="search"
            size={13}
            color={mode === 'browse' ? theme.onBrand : theme.subtext}
          />
          <Text
            style={[
              styles.modeBtnText,
              {
                color: mode === 'browse' ? theme.onBrand : theme.subtext,
              },
            ]}
          >
            Browse
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: mode === 'find' }}
          onPress={() => setMode('find')}
          style={[
            styles.modeBtn,
            mode === 'find' && { backgroundColor: theme.brand },
          ]}
        >
          <Icon
            name="compass"
            size={13}
            color={mode === 'find' ? theme.onBrand : theme.subtext}
          />
          <Text
            style={[
              styles.modeBtnText,
              {
                color: mode === 'find' ? theme.onBrand : theme.subtext,
              },
            ]}
          >
            Find my space
          </Text>
        </TouchableOpacity>
      </View>

      {mode === 'find' ? (
        <React.Suspense
          fallback={
            <View style={styles.findLoading}>
              <Text style={[styles.findLoadingText, { color: theme.subtext }]}>
                Loading your space finder…
              </Text>
            </View>
          }
        >
          <FindMySpace />
        </React.Suspense>
      ) : (
        <>
          <View
            style={[
              styles.searchContainer,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
        <Icon name="search" size={20} color={theme.subtext} />
        <TextInput
          placeholder="Search places, cities, or addresses"
          placeholderTextColor={theme.subtext}
          value={search}
          onChangeText={setSearch}
          style={[styles.input, { color: theme.text }]}
        />
        {search.length > 0 && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            accessibilityHint="Clears the place search"
            onPress={() => setSearch('')}
            style={styles.clearButton}
          >
            <Icon name="x" size={13} color={theme.subtext} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        <FilterChip
          label={locating ? 'Locating…' : 'Near me'}
          icon="pin"
          active={nearMe}
          onPress={toggleNearMe}
        />
        {activities.map((item) => (
          <FilterChip
            key={item.key}
            label={item.label}
            icon={item.icon}
            active={activeActivity === item.key}
            onPress={() => {
              setActiveActivity(item.key);
              setNearMeError(null);
            }}
          />
        ))}
      </ScrollView>

      <View style={styles.microNoteRow}>
        <Icon name="info" size={12} color={theme.subtext} />
        <Text style={[styles.microNote, { color: theme.subtext }]}>
          Activity filters use reported amenities and may be incomplete.
        </Text>
      </View>

      {nearMeError && (
        <View style={styles.nearMeErrorRow}>
          <Text style={[styles.nearMeError, { color: theme.amber }]}>
            {nearMeError}
          </Text>
          {nearMeBlocked && (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => Linking.openSettings()}
            >
              <Text style={[styles.nearMeError, { color: theme.brand }]}>
                Open Settings
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Places in DFW
        </Text>
        <Text style={[styles.resultCount, { color: theme.subtext }]}>
          {filteredLocations.length}{' '}
          {filteredLocations.length === 1 ? 'place' : 'places'}
        </Text>
      </View>

      {listedLocations.length > 0 ? (
        listedLocations.map(({ location, distance }) => (
          <LocationCard
            key={location.id}
            location={location}
            distance={
              distance != null ? formatDistance(distance) : undefined
            }
            onPress={() => router.push(`/location/${location.id}`)}
          />
        ))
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
            <Icon name="search" size={24} color={theme.brand} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            No places match
          </Text>
          <Text style={[styles.emptyText, { color: theme.subtext }]}>
            Try another activity, or clear your search and start again.
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            style={[
              styles.emptyButton,
              { backgroundColor: theme.brand },
            ]}
            onPress={() => {
              setSearch('');
              setActiveActivity('all');
            }}
          >
            <Text
              style={[
                styles.emptyButtonText,
                { color: theme.onBrand },
              ]}
            >
              Clear filters
            </Text>
          </TouchableOpacity>
        </View>
      )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  findLoading: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  findLoadingText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
  },
  content: {
    padding: 20,
    paddingBottom: 24,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  titleText: {
    flex: 1,
  },

  heading: {
    fontFamily: Fonts.displayBold,
    fontSize: 33,
    lineHeight: 35.6,
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  introduction: {
    fontFamily: Fonts.body,
    fontSize: 14.9,
    lineHeight: 21.6,
    marginBottom: 14,
  },
  modeToggle: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 999,
    padding: 3,
    marginBottom: 14,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  modeBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 12.8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 14,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontFamily: Fonts.body,
    fontSize: 16,
  },
  clearButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filters: {
    paddingTop: 12,
    paddingBottom: 4,
  },
  microNoteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
    marginTop: 8,
  },
  microNote: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16.5,
  },
  nearMeError: {
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16.5,
  },
  nearMeErrorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: Fonts.displayBold,
    fontSize: 18.7,
    letterSpacing: -0.2,
    marginTop: 23,
    marginBottom: 11,
  },
  resultCount: {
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
    lineHeight: 18.7,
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
});
