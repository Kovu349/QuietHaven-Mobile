import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Linking,
  ScrollView,
  Share,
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
import {
  cityFromAddress,
  formatCheckedDate,
} from '../../lib/format';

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

const dayKeys = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

export default function LocationDetailsScreen() {
  const { id } = useLocalSearchParams();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { isSaved, toggleSaved } = useSavedLocations();
  const [showWeek, setShowWeek] = useState(false);

  const location = locations.find((item) => item.id === id);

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
  const city = cityFromAddress(location.address);
  const todayKey = dayKeys[new Date().getDay()];
  const hoursToday = hours?.[todayKey] ?? 'Not confirmed';
  const saved = isSaved(location.id);

  const shareLocation = async () => {
    try {
      await Share.share({
        message: `${location.name} · ${location.address} — found on QuietHaven`,
      });
    } catch {
      // The user cancelled the share sheet.
    }
  };

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 32,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => router.back()}
          style={[
            styles.iconButton,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <Ionicons name="chevron-back" size={20} color={theme.text} />
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Share ${location.name}`}
          onPress={shareLocation}
          style={[
            styles.iconButton,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <Ionicons name="share-outline" size={17} color={theme.text} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.title, { color: theme.text }]}>
        {location.name}
      </Text>
      <Text style={[styles.meta, { color: theme.subtext }]}>
        {location.category}
        {city ? ` · ${city}, TX` : ''}
      </Text>

      <View style={styles.addressRow}>
        <Ionicons
          name="location-outline"
          size={14}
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

      <View style={styles.actions}>
        <TouchableOpacity
          accessibilityRole="button"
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
          <Ionicons name="navigate-outline" size={15} color={theme.onBrand} />
          <Text style={[styles.buttonText, { color: theme.onBrand }]}>
            Directions
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove from saved' : 'Save location'}
          style={[
            styles.secondaryButton,
            {
              backgroundColor: saved
                ? theme.brandSoft
                : theme.card,
              borderColor: saved ? 'transparent' : theme.brand,
            },
          ]}
          onPress={() => toggleSaved(location.id)}
        >
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={15}
            color={theme.brand}
          />
          <Text style={[styles.buttonText, { color: theme.brand }]}>
            {saved ? 'Saved' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.factList,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <FactRow
          icon="time-outline"
          label="Hours today"
          value={hoursToday}
          muted={hoursToday === 'Not confirmed'}
          theme={theme}
        />
        <FactRow
          icon="volume-medium-outline"
          label="Noise"
          value="No recent reports"
          muted
          theme={theme}
        />
        <FactRow
          icon="people-outline"
          label="Crowd"
          value="No recent reports"
          muted
          last
          theme={theme}
        />
      </View>

      {hours && (
        <>
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.weekToggle}
            onPress={() => setShowWeek((value) => !value)}
          >
            <Text style={[styles.linkText, { color: theme.brand }]}>
              {showWeek ? 'Hide full week' : 'See full week'}
            </Text>
            <Ionicons
              name={showWeek ? 'chevron-up' : 'chevron-down'}
              size={13}
              color={theme.brand}
            />
          </TouchableOpacity>

          {showWeek && (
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
          )}
        </>
      )}

      <TouchableOpacity
        accessibilityRole="link"
        style={styles.linkRow}
        onPress={() => Linking.openURL(location.website)}
      >
        <Ionicons name="open-outline" size={13} color={theme.brand} />
        <Text style={[styles.linkText, { color: theme.brand }]}>
          Official website · hours & details
        </Text>
      </TouchableOpacity>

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
          Reported by the venue or community. Not independently checked.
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
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Something wrong?
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          style={[
            styles.reportRow,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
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

type FactRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  muted?: boolean;
  last?: boolean;
  theme: ReturnType<typeof useTheme>;
};

function FactRow({
  icon,
  label,
  value,
  muted = false,
  last = false,
  theme,
}: FactRowProps) {
  return (
    <View
      style={[
        styles.fact,
        last && styles.factLast,
        { borderBottomColor: theme.border },
      ]}
    >
      <View style={styles.factLabelGroup}>
        <Ionicons name={icon} size={14} color={theme.subtext} />
        <Text style={[styles.factLabel, { color: theme.subtext }]}>
          {label}
        </Text>
      </View>
      <Text
        style={[
          styles.factValue,
          { color: muted ? theme.subtext : theme.text },
        ]}
      >
        {value}
      </Text>
    </View>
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    marginBottom: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  meta: {
    fontSize: 12,
    marginTop: 4,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
    marginTop: 9,
  },
  address: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    marginTop: 15,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  trustText: {
    fontSize: 11,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 15,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 7,
  },
  secondaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderWidth: 1,
    borderRadius: 12,
    gap: 7,
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  factList: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    marginTop: 15,
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10.5,
    borderBottomWidth: 1,
  },
  factLast: {
    borderBottomWidth: 0,
  },
  factLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  factLabel: {
    fontSize: 12.5,
  },
  factValue: {
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'right',
  },
  weekToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  linkText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  hoursCard: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginTop: 8,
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
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
});
