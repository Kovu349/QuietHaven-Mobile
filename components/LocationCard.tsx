import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Amenities } from '../constants/Amenities';
import { Fonts } from '../constants/Typography';
import type { Location } from '../data/types';
import { useTheme } from '../hooks/useTheme';
import {
  activeHours,
  cityFromAddress,
  formatCheckedDate,
  openStatus,
} from '../lib/format';
import { AmenityChip } from './AmenityChip';
import { Icon, type IconName } from './Icon';

type LocationCardProps = {
  location: Location;
  onPress: () => void;
  saved?: boolean;
  onToggleSaved?: () => void;
  /** Shown in the trust row instead of the city when sorted by distance. */
  distance?: string;
};

function categoryIcon(category: string): IconName {
  if (category === 'Coffee Shop') return 'coffee';
  if (category === 'Academic Library') return 'cap';
  return 'library';
}

export function LocationCard({
  location,
  onPress,
  saved = false,
  onToggleSaved,
  distance,
}: LocationCardProps) {
  const theme = useTheme();
  const city = cityFromAddress(location.address);
  const checked = location.lastVerified;
  const status = openStatus(activeHours(location));

  const shownAmenities = Amenities.filter(
    ({ key }) => location.amenities[key] === true
  ).slice(0, 3);
  const moreCount =
    Amenities.filter(({ key }) => location.amenities[key] === true).length -
    shownAmenities.length;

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
          <Icon
            name={categoryIcon(location.category)}
            size={20}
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
              {
                backgroundColor: theme.brandSoft,
                borderColor: theme.border,
              },
            ]}
          >
            <Icon
              name={saved ? 'bookmarkFilled' : 'bookmark'}
              size={15}
              color={theme.brand}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.chevron}>
            <Icon
              name="chevronRight"
              size={16}
              color={theme.subtext}
            />
          </View>
        )}
      </View>

      <View style={styles.addressRow}>
        <Icon name="pin" size={13} color={theme.subtext} />
        <Text style={[styles.address, { color: theme.subtext }]}>
          {location.address}
        </Text>
      </View>

      {status && (
        <View style={styles.statusRow}>
          <View
            style={[
              styles.status,
              {
                backgroundColor: status.open
                  ? theme.brandSoft
                  : theme.background,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: status.open
                    ? theme.brand
                    : theme.subtext,
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: status.open ? theme.brand : theme.subtext },
              ]}
            >
              {status.label}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.amenities}>
        {shownAmenities.map((item) => (
          <AmenityChip
            key={item.key}
            label={item.label}
            value={location.amenities[item.key]}
            icon={item.icon}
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
        <Icon
          name="shield"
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
        {distance ? (
          <View style={styles.distanceTag}>
            <Icon name="pin" size={11} color={theme.brand} />
            <Text style={[styles.trustText, { color: theme.brand }]}>
              {distance}
            </Text>
          </View>
        ) : onToggleSaved ? (
          saved && (
            <View style={styles.savedTag}>
              <Icon
                name="bookmarkFilled"
                size={11}
                color={theme.subtext}
              />
              <Text
                style={[styles.trustText, { color: theme.subtext }]}
              >
                Saved
              </Text>
            </View>
          )
        ) : (
          <Text
            style={[
              styles.trustText,
              styles.trustCity,
              { color: theme.subtext },
            ]}
          >
            {city}
          </Text>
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
    shadowColor: '#202A2E',
    shadowOpacity: 0.04,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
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
  name: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 19.8,
  },
  chevron: {
    marginTop: 9,
  },
  category: {
    fontFamily: Fonts.body,
    fontSize: 12.1,
    marginTop: 2,
  },
  bookmarkButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
    marginTop: 10,
  },
  statusRow: {
    marginTop: 8,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: Fonts.semibold,
    fontSize: 10.5,
  },
  address: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 12.7,
    lineHeight: 17.6,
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
    borderStyle: 'dashed',
    borderRadius: 8,
  },
  moreText: {
    fontFamily: Fonts.semibold,
    fontSize: 12.1,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    paddingTop: 9,
    borderTopWidth: 1,
    borderStyle: 'dashed',
  },
  trustText: {
    fontFamily: Fonts.semibold,
    fontSize: 11.6,
  },
  trustCity: {
    marginLeft: 'auto',
  },
  savedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
  },
  distanceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 'auto',
  },
});
