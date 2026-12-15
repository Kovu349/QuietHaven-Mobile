import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmenityChip } from '../../components/AmenityChip';
import { locations } from '../../data/locations';
import { useSavedLocations } from '../../hooks/SavedLocationsProvider';
import { useTheme } from '../../hooks/useTheme';
import { openSupportEmail } from '../../lib/email';
import { formatCheckedDate } from '../../lib/format';

const amenityLabels = [
  ['wifi', 'Wi-Fi'],
  ['outlets', 'Outlets'],
  ['restrooms', 'Restrooms'],
  ['seating', 'Seating'],
  ['studyRooms', 'Study rooms'],
  ['parking', 'Parking'],
  ['computers', 'Computers'],
] as const;

const days = [
  ['monday', 'Monday'],
  ['tuesday', 'Tuesday'],
  ['wednesday', 'Wednesday'],
  ['thursday', 'Thursday'],
  ['friday', 'Friday'],
  ['saturday', 'Saturday'],
  ['sunday', 'Sunday'],
] as const;

export default function LocationDetailsScreen() {
  const { id } = useLocalSearchParams();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { isSaved, toggleSaved, markViewed } = useSavedLocations();

  const location = locations.find((item) => item.id === id);

  useEffect(() => {
    if (location) markViewed(location.id);
  }, [location, markViewed]);

  if (!location) {
    return (
      <View
        style={[
          styles.center,
          { backgroundColor: theme.background },
        ]}
      >
        <Text style={{ color: theme.text }}>
          Location not found
        </Text>
      </View>
    );
  }

  const hours = location.hours;
  const saved = isSaved(location.id);

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 32 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.identityCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: theme.text }]}>
          {location.name}
        </Text>
        <Text style={[styles.category, { color: theme.subtext }]}>
          {location.category}
        </Text>
        <View style={styles.addressRow}>
          <Ionicons
            name="location-outline"
            size={18}
            color={theme.subtext}
          />
          <Text style={[styles.address, { color: theme.subtext }]}>
            {location.address}
          </Text>
        </View>
        <View
          style={[
            styles.trustRow,
            { backgroundColor: theme.brandSoft },
          ]}
        >
          <Ionicons
            name="shield-checkmark-outline"
            size={13}
            color={theme.brand}
          />
          <Text style={[styles.trustText, { color: theme.chipText }]}>
            Hours checked {formatCheckedDate(location.lastVerified)}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.primaryButton,
            { backgroundColor: theme.brand },
          ]}
          onPress={() =>
            Linking.openURL(
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.address)}`
            )
          }
        >
          <Ionicons name="navigate-outline" size={18} color={theme.card} />
          <Text style={[styles.primaryButtonText, { color: theme.card }]}>
            Directions
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.secondaryButton,
            {
              backgroundColor: theme.card,
              borderColor: theme.brand,
            },
          ]}
          onPress={() => Linking.openURL(location.website)}
        >
          <Ionicons name="globe-outline" size={18} color={theme.brand} />
          <Text style={[styles.secondaryButtonText, { color: theme.brand }]}>
            Visit website
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove from saved' : 'Save location'}
          style={[
            styles.saveButton,
            {
              backgroundColor: saved
                ? theme.brandSoft
                : theme.background,
              borderColor: saved ? 'transparent' : theme.border,
            },
          ]}
          onPress={() => toggleSaved(location.id)}
        >
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={saved ? theme.brand : theme.subtext}
          />
          <Text
            style={[
              styles.saveText,
              { color: saved ? theme.chipText : theme.subtext },
            ]}
          >
            {saved ? 'Saved' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      {hours && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Hours
          </Text>
          <View
            style={[
              styles.hoursCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            {days.map(([key, label], index) => (
              <View
                key={key}
                style={[
                  styles.hoursRow,
                  index === days.length - 1 && styles.hoursRowLast,
                ]}
              >
                <Text
                  style={[styles.hoursDay, { color: theme.subtext }]}
                >
                  {label}
                </Text>
                <Text
                  style={[styles.hoursValue, { color: theme.text }]}
                >
                  {hours[key] ?? 'Unknown'}
                </Text>
              </View>
            ))}
          </View>
          <Text style={[styles.dataNote, { color: theme.subtext }]}>
            {location.hoursNote
              ? `${location.hoursNote} Hours checked ${formatCheckedDate(location.lastVerified)}.`
              : `Hours checked ${formatCheckedDate(location.lastVerified)} against the official source.`}
          </Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Amenities
        </Text>
        <View style={styles.amenities}>
          {amenityLabels.map(([key, label]) => (
            <AmenityChip
              key={key}
              label={label}
              value={location.amenities[key]}
            />
          ))}
        </View>
        <Text style={[styles.dataNote, { color: theme.subtext }]}>
          Amenity states reflect the current dataset and may need further
          confirmation.
        </Text>
      </View>

      {location.notes && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Notes
          </Text>
          <View
            style={[
              styles.notesCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={[styles.notes, { color: theme.text }]}>
              {location.notes}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <TouchableOpacity
          style={[
            styles.reportRow,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
          accessibilityRole="button"
          onPress={() =>
            openSupportEmail(
              `QuietHaven listing report: ${location.name}`,
              `Listing: ${location.name}\nAddress: ${location.address}\n\nWhat looks wrong?\n`
            )
          }
        >
          <Ionicons name="flag-outline" size={18} color={theme.brand} />
          <Text style={[styles.reportText, { color: theme.text }]}>
            Report a wrong listing
          </Text>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={theme.subtext}
          />
        </TouchableOpacity>
      </View>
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  identityCard: {
    padding: 18,
    borderWidth: 1,
    borderRadius: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
  },
  category: {
    fontSize: 14,
    marginTop: 6,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 14,
  },
  address: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    marginLeft: 8,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  trustText: {
    fontSize: 11,
    fontWeight: '600',
  },
  actions: {
    gap: 10,
    marginTop: 18,
  },
  primaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    fontWeight: '700',
  },
  secondaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    borderWidth: 1,
    borderRadius: 12,
    gap: 8,
  },
  secondaryButtonText: {
    fontWeight: '700',
  },
  saveButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 13,
    borderWidth: 1,
    borderRadius: 12,
    gap: 8,
  },
  saveText: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  hoursCard: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.18)',
  },
  hoursRowLast: {
    borderBottomWidth: 0,
  },
  hoursDay: {
    fontSize: 13,
  },
  hoursValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderWidth: 1,
    borderRadius: 12,
  },
  reportText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  dataNote: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 12,
  },
  notesCard: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
  },
  notes: {
    fontSize: 15,
    lineHeight: 22,
  },
});
