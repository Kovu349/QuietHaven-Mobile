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
  'All',
  'Library',
  'Coffee Shop',
  'Academic Library',
];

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
      <Text style={[styles.heading, { color: theme.text }]}>
        Discover
      </Text>

      <Text style={[styles.introduction, { color: theme.subtext }]}>
        Find study-friendly spaces for working, reading, and focusing.
      </Text>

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

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Browse by category
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {categories.map((category) => (
          <FilterChip
            key={category}
            label={category}
            active={activeCategory === category}
            onPress={() => setActiveCategory(category)}
          />
        ))}
      </ScrollView>

      <Text style={[styles.dataNote, { color: theme.subtext }]}>
        Amenity details come from the current location dataset and may
        require further confirmation.
      </Text>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Study spots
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
