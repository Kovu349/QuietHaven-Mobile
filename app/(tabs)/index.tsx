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
import { locations } from '../../data/locations';
import { useTheme } from '../../hooks/useTheme';

const categories = [
  { key: 'All', label: 'All', icon: 'compass-outline' },
  { key: 'Library', label: 'Libraries', icon: 'library-outline' },
  { key: 'Coffee Shop', label: 'Coffee shops', icon: 'cafe-outline' },
  {
    key: 'Academic Library',
    label: 'Campus',
    icon: 'school-outline',
  },
] as const;

export default function DiscoverScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredLocations = locations.filter((location) => {
    const searchText = search.trim().toLowerCase();
    const matchesCategory =
      activeCategory === 'All' ||
      location.category === activeCategory;
    const matchesSearch =
      searchText.length === 0 ||
      location.name.toLowerCase().includes(searchText) ||
      location.category.toLowerCase().includes(searchText) ||
      location.address.toLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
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
        {categories.map((category) => (
          <FilterChip
            key={category.key}
            label={category.label}
            icon={category.icon}
            active={activeCategory === category.key}
            onPress={() => setActiveCategory(category.key)}
          />
        ))}
      </ScrollView>

      <Text style={[styles.dataNote, { color: theme.subtext }]}>
        Amenities are reported by the venue or community and are not
        independently verified.
      </Text>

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
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  heading: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  introduction: {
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
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 12,
  },
  resultCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  filters: {
    paddingBottom: 2,
  },
  dataNote: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 14,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 24,
  },
});
