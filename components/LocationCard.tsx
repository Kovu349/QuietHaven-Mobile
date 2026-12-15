import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import type { Location } from '../data/types';
import { useTheme } from '../hooks/useTheme';
import { cityFromAddress, formatCheckedDate } from '../lib/format';
import { AmenityChip } from './AmenityChip';

type LocationCardProps = {
  location: Location;
  onPress: () => void;
  saved?: boolean;
  onToggleSaved?: () => void;
};

// Same order as the concept mockup. The detail screen shows the full list.
const amenityPriority = [
  ['wifi', 'Wi-Fi'],
  ['outlets', 'Outlets'],
  ['restrooms', 'Restrooms'],
  ['seating', 'Seating'],
  ['studyRooms', 'Study rooms'],
  ['parking', 'Parking'],
  ['computers', 'Computers'],
] as const;

function categoryIcon(category: string): keyof typeof Ionicons.glyphMap {
  if (category === 'Coffee Shop') return 'cafe-outline';
  if (category === 'Academic Library') return 'school-outline';
  return 'library-outline';
}

export function LocationCard({
  location,
  onPress,
  saved = false,
  onToggleSaved,
}: LocationCardProps) {
  const theme = useTheme();
  const city = cityFromAddress(location.address);
  const checked = location.lastVerified;

  const shownAmenities = amenityPriority
    .filter(([key]) => location.amenities[key] === true)
    .slice(0, 3);
  const moreCount =
    amenityPriority.length - shownAmenities.length;

  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${location.name}, ${location.category}. View details.`}
      style={[
        styles.container,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.iconTile,
            { backgroundColor: theme.brandSoft },
          ]}
        >
          <Ionicons
            name={categoryIcon(location.category)}
            size={19}
            color={theme.brand}
          />
        </View>

        <View style={styles.titleContainer}>
          <Text style={[styles.name, { color: theme.text }]}>
            {location.name}
          </Text>
          <Text
            style={[styles.category, { color: theme.subtext }]}
          >
            {location.category}
            {city ? ` · ${city}` : ''}
          </Text>
        </View>

        {onToggleSaved ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={
              saved
                ? `Remove ${location.name} from saved`
                : `Save ${location.name}`
            }
            onPress={onToggleSaved}
            style={[
              styles.bookmarkButton,
              { backgroundColor: theme.brandSoft },
            ]}
          >
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={15}
              color={theme.brand}
            />
          </TouchableOpacity>
        ) : (
          <Ionicons
            name="chevron-forward"
            size={16}
            color={theme.subtext}
          />
        )}
      </View>

      <View style={styles.addressRow}>
        <Ionicons
          name="location-outline"
          size={13}
          color={theme.subtext}
        />
        <Text style={[styles.address, { color: theme.subtext }]}>
          {location.address}
        </Text>
      </View>

      <View style={styles.amenities}>
        {shownAmenities.map(([key, label]) => (
          <AmenityChip
            key={key}
            label={label}
            value={location.amenities[key]}
            compact
          />
        ))}
        {moreCount > 0 && (
          <View
            style={[
              styles.moreChip,
              { borderColor: theme.border },
            ]}
          >
            <Text
              style={[styles.moreText, { color: theme.subtext }]}
            >
              +{moreCount} more
            </Text>
          </View>
        )}
      </View>

      <View
        style={[
          styles.trustRow,
          { borderTopColor: theme.border },
        ]}
      >
        <Ionicons
          name={checked ? 'shield-checkmark-outline' : 'shield-outline'}
          size={13}
          color={checked ? theme.brand : theme.amber}
        />
        <Text
          style={[
            styles.trustText,
            { color: checked ? theme.brand : theme.amber },
          ]}
        >
          {checked
            ? `Checked ${formatCheckedDate(checked)}`
            : 'Not recently verified'}
        </Text>
        {saved && (
          <View style={styles.savedTag}>
            <Ionicons
              name="bookmark"
              size={11}
              color={theme.subtext}
            />
            <Text
              style={[styles.trustText, { color: theme.subtext }]}
            >
              Saved
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
  },
  iconTile: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flex: 1,
    minWidth: 0,
  },
  bookmarkButton: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 19,
  },
  category: {
    fontSize: 11,
    marginTop: 2,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
    marginTop: 10,
  },
  address: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 10,
  },
  moreChip: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderWidth: 1,
    borderRadius: 8,
  },
  moreText: {
    fontSize: 11,
    fontWeight: '600',
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    paddingTop: 9,
    borderTopWidth: 1,
  },
  trustText: {
    fontSize: 11,
    fontWeight: '600',
  },
  savedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
  },
});
