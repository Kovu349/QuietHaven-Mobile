import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterChip } from '../../components/FilterChip';
import { LocationCard } from '../../components/LocationCard';
import { Fonts } from '../../constants/Typography';
import { locations } from '../../data/locations';
import type { Location } from '../../data/types';
import { useTheme } from '../../hooks/useTheme';

type Activity = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  matches: (location: Location) => boolean;
};

const activities: Activity[] = [
  {
    key: 'all',
    label: 'All',
    icon: 'compass-outline',
    matches: () => true,
  },
  {
    key: 'quiet',
    label: 'Quiet study',
    icon: 'volume-medium-outline',
    matches: (location) =>
      location.category.includes('Library') ||
      location.amenities.studyRooms === true,
  },
  {
    key: 'work',
    label: 'Remote work',
    icon: 'laptop-outline',
    matches: (location) =>
      location.amenities.wifi === true &&
      location.amenities.outlets === true,
  },
  {
    key: 'reading',
    label: 'Reading',
    icon: 'book-outline',
    matches: (location) => location.amenities.seating === true,
  },
  {
    key: 'group',
    label: 'Group work',
    icon: 'people-outline',
    matches: (location) => location.amenities.studyRooms === true,
  },
  {
    key: 'meeting',
    label: 'Meetings',
    icon: 'cafe-outline',
    matches: (location) =>
      location.category === 'Coffee Shop' ||
      location.amenities.studyRooms === true,
  },
];

export default function DiscoverScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [activeActivity, setActiveActivity] = useState('all');

  const activity =
    activities.find((item) => item.key === activeActivity) ??
    activities[0];

  const filteredLocations = locations.filter((location) => {
    const searchText = search.trim().toLowerCase();

    if (!activity.matches(location)) return false;
    if (searchText.length === 0) return true;

    return (
      location.name.toLowerCase().includes(searchText) ||
      location.category.toLowerCase().includes(searchText) ||
      location.address.toLowerCase().includes(searchText)
    );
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
            Discover
          </Text>
          <Text
            style={[styles.introduction, { color: theme.subtext }]}
          >
            Find a space that fits what you&apos;re doing.
          </Text>
        </View>
        <View
          style={[
            styles.areaPill,
            { backgroundColor: theme.brandSoft },
          ]}
        >
          <Ionicons
            name="location-outline"
            size={11}
            color={theme.brand}
          />
          <Text style={[styles.areaText, { color: theme.brand }]}>
            DFW
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.searchContainer,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <Ionicons
          name="search-outline"
          size={20}
          color={theme.subtext}
        />
        <TextInput
          placeholder="Search places or addresses"
          placeholderTextColor={theme.subtext}
          value={search}
          onChangeText={setSearch}
          style={[styles.input, { color: theme.text }]}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {activities.map((item) => (
          <FilterChip
            key={item.key}
            label={item.label}
            icon={item.icon}
            active={activeActivity === item.key}
            onPress={() => setActiveActivity(item.key)}
          />
        ))}
      </ScrollView>

      <View style={styles.microNoteRow}>
        <Ionicons
          name="information-circle-outline"
          size={12}
          color={theme.subtext}
        />
        <Text style={[styles.microNote, { color: theme.subtext }]}>
          Activity filters use reported amenities and may be incomplete.
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Places in DFW
        </Text>
        <Text style={[styles.resultCount, { color: theme.subtext }]}>
          {filteredLocations.length}
        </Text>
      </View>

      {filteredLocations.length > 0 ? (
        filteredLocations.map((location) => (
          <LocationCard
            key={location.id}
            location={location}
            onPress={() => router.push(`/location/${location.id}`)}
          />
        ))
      ) : (
        <Text style={[styles.emptyText, { color: theme.subtext }]}>
          No locations match your search.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  areaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    marginTop: 8,
  },
  areaText: {
    fontFamily: Fonts.bold,
    fontSize: 10.5,
    letterSpacing: 0.4,
  },
  heading: {
    fontFamily: Fonts.displayBold,
    fontSize: 30,
    letterSpacing: -0.6,
  },
  introduction: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 45,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 14,
    marginTop: 20,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontFamily: Fonts.body,
  },
  filters: {
    paddingTop: 12,
    paddingBottom: 2,
  },
  microNoteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
    marginTop: 10,
  },
  microNote: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: Fonts.display,
    fontSize: 17,
    marginTop: 24,
    marginBottom: 12,
  },
  resultCount: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 24,
  },
});
