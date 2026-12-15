import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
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
import { Icon, type IconName } from '../../components/Icon';
import { Amenities } from '../../constants/Amenities';
import { Fonts } from '../../constants/Typography';
import { locations } from '../../data/locations';
import { useSavedLocations } from '../../hooks/SavedLocationsProvider';
import { useTheme } from '../../hooks/useTheme';
import { openSupportEmail } from '../../lib/email';
import {
  cityFromAddress,
  formatCheckedDate,
} from '../../lib/format';

// Lets the static web export render every location page, so /location/1
// works on the deployed site as well as in the native app.
export function generateStaticParams() {
  return locations.map((location) => ({ id: location.id }));
}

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
  const { isSaved, toggleSaved } = useSavedLocations();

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
          <Icon name="chevronLeft" size={20} color={theme.text} />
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
          <Icon name="share" size={17} color={theme.text} />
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
        <Icon name="pin" size={14} color={theme.subtext} />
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
        <Icon name="shield" size={13} color={theme.brand} />
        <Text style={[styles.trustText, { color: theme.chipText }]}>
          Hours checked {formatCheckedDate(location.lastVerified)}
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.trustLink}
          onPress={() =>
            router.push({
              pathname: '/more',
              params: { sheet: 'verify' },
            })
          }
        >
          <Text style={[styles.trustLinkText, { color: theme.chipText }]}>
            How we verify
          </Text>
          <Icon name="arrowUpRight" size={10} color={theme.chipText} />
        </TouchableOpacity>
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
          <Icon name="pin" size={15} color={theme.onBrand} />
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
              backgroundColor: theme.card,
              borderColor: theme.brand,
            },
          ]}
          onPress={() =>
            toggleSaved(location.id, location.lastVerified)
          }
        >
          <Icon
            name={saved ? 'bookmarkFilled' : 'bookmark'}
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
          icon="volume"
          label="Noise"
          value="No recent reports"
          muted
          theme={theme}
        />
        <FactRow
          icon="users"
          label="Crowd"
          value="No recent reports"
          muted
          last
          theme={theme}
        />
      </View>

      {hours && (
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
                { borderBottomColor: theme.border },
              ]}
            >
              <Text style={[styles.hoursDay, { color: theme.subtext }]}>
                {label}
              </Text>
              <Text style={[styles.hoursValue, { color: theme.text }]}>
                {hours[key] ?? 'Unknown'}
              </Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity
        accessibilityRole="link"
        style={styles.linkRow}
        onPress={() => Linking.openURL(location.website)}
      >
        <Icon name="arrowUpRight" size={13} color={theme.brand} />
        <Text style={[styles.linkText, { color: theme.brand }]}>
          Official website · hours & details
        </Text>
      </TouchableOpacity>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Amenities
        </Text>
        <View style={styles.amenities}>
          {Amenities.map(({ key, label, icon }) => (
            <AmenityChip
              key={key}
              label={label}
              icon={icon}
              value={location.amenities[key]}
            />
          ))}
        </View>
        <Text style={[styles.dataNote, { color: theme.subtext }]}>
          Reported by the venue or community. Not independently checked.
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Right now
          </Text>
          <Text style={[styles.sectionCount, { color: theme.subtext }]}>
            Community reports
          </Text>
        </View>
        <View
          style={[
            styles.conditionCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <View style={styles.conditionEmpty}>
            <Icon name="users" size={18} color={theme.subtext} />
            <Text
              style={[
                styles.conditionEmptyText,
                { color: theme.subtext },
              ]}
            >
              No recent reports. Conditions are unknown.
            </Text>
          </View>
          <Text
            style={[
              styles.dataNote,
              { color: theme.subtext, marginTop: 4 },
            ]}
          >
            Be the first to share what it&apos;s like right now.
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            style={[styles.ghostButton, { borderColor: theme.border }]}
            onPress={() =>
              openSupportEmail(
                `QuietHaven conditions: ${location.name}`,
                `Listing: ${location.name}\nAddress: ${location.address}\n\nNoise:\nCrowd:\nSeating:\n\nAnything else?\n`
              )
            }
          >
            <Icon name="plus" size={14} color={theme.brand} />
            <Text style={[styles.ghostButtonText, { color: theme.brand }]}>
              Report conditions
            </Text>
          </TouchableOpacity>
        </View>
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
          <View
            style={[
              styles.reportIcon,
              { backgroundColor: theme.brandSoft },
            ]}
          >
            <Icon name="flag" size={16} color={theme.brand} />
          </View>
          <Text style={[styles.reportText, { color: theme.text }]}>
            Report a wrong listing
          </Text>
          <Icon
            name="chevronRight"
            size={15}
            color={theme.subtext}
          />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

type FactRowProps = {
  icon: IconName;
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
        <Icon name={icon} size={14} color={theme.subtext} />
        <Text style={[styles.factLabel, { color: theme.subtext }]}>
          {label}
        </Text>
      </View>
      <Text
        style={[
          styles.factValue,
          {
            color: muted ? theme.faint : theme.text,
            fontFamily: muted ? Fonts.medium : Fonts.semibold,
          },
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
    fontFamily: Fonts.displayBold,
    fontSize: 29.7,
    lineHeight: 31.9,
    letterSpacing: -0.5,
    marginTop: 16,
    marginBottom: 4,
  },
  meta: {
    fontFamily: Fonts.body,
    fontSize: 13.2,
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
    fontFamily: Fonts.body,
    fontSize: 13.8,
    lineHeight: 19.8,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'stretch',
    marginTop: 14,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 11,
  },
  trustText: {
    fontFamily: Fonts.semibold,
    fontSize: 11.6,
  },
  trustLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 'auto',
  },
  trustLinkText: {
    fontFamily: Fonts.semibold,
    fontSize: 11,
    textDecorationLine: 'underline',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 13,
    borderRadius: 12,
    gap: 7,
  },
  secondaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 13,
    borderWidth: 1,
    borderRadius: 12,
    gap: 7,
  },
  buttonText: {
    fontFamily: Fonts.bold,
    fontSize: 14.3,
  },
  factList: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 2,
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
    fontFamily: Fonts.body,
    fontSize: 13.8,
  },
  factValue: {
    fontFamily: Fonts.semibold,
    fontSize: 13.8,
    textAlign: 'right',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  linkText: {
    fontFamily: Fonts.semibold,
    fontSize: 12.7,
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
  },
  hoursRowLast: {
    borderBottomWidth: 0,
  },
  hoursDay: {
    fontFamily: Fonts.body,
    fontSize: 13.8,
  },
  hoursValue: {
    flex: 1,
    fontFamily: Fonts.semibold,
    fontSize: 13.8,
    textAlign: 'right',
  },
  section: {
    marginTop: 0,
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
  sectionCount: {
    fontFamily: Fonts.medium,
    fontSize: 11.6,
  },
  conditionCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  conditionEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  conditionEmptyText: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 13.8,
    lineHeight: 18.7,
  },
  ghostButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 13,
    borderWidth: 1,
    borderRadius: 12,
    marginTop: 12,
  },
  ghostButtonText: {
    fontFamily: Fonts.semibold,
    fontSize: 14.3,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dataNote: {
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16.7,
    marginTop: 12,
  },
  notesCard: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 14,
  },
  notes: {
    fontFamily: Fonts.body,
    fontSize: 13.8,
    lineHeight: 21.3,
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 16,
  },
  reportIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportText: {
    flex: 1,
    fontFamily: Fonts.semibold,
    fontSize: 14.3,
  },
});
