import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmenityChip } from '../../components/AmenityChip';
import { Icon, type IconName } from '../../components/Icon';
import { ListingReportSheet } from '../../components/ListingReportSheet';
import { Sheet } from '../../components/Sheet';
import { WriteReviewSheet } from '../../components/WriteReviewSheet';
import { Amenities } from '../../constants/Amenities';
import { Fonts } from '../../constants/Typography';
import { locations } from '../../data/locations';
import {
  academicPolicies,
  libraryPolicies,
} from '../../data/libraryPolicies';
import type { WeeklyHours } from '../../data/types';
import { useSavedLocations } from '../../hooks/SavedLocationsProvider';
import { useTheme } from '../../hooks/useTheme';
import { logEvent } from '../../lib/events';
import {
  activeHours,
  gridHours,
  cityFromAddress,
  formatCheckedDate,
  formatRelativeTime,
  localIsoDate,
} from '../../lib/format';
import {
  deleteMyReport,
  fetchLocationConditions,
  fetchMyLatestReportId,
  submitConditionReport,
  type LocationConditions,
} from '../../lib/reports';
import {
  deleteMyReview,
  fetchReviews,
  type Review,
} from '../../lib/reviews';

// Lets the static web export render every location page, so /location/1
// works on the deployed site as well as in the native app.
export function generateStaticParams() {
  return locations.map((location) => ({ id: location.id }));
}

const cap = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const dayKeys = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

function todayHours(hours: WeeklyHours) {
  if (!hours) return null;
  return hours[dayKeys[new Date().getDay()]];
}

const seatingTypeOptions = [
  { key: 'tables', label: 'Tables' },
  { key: 'couches', label: 'Couches' },
  { key: 'bar', label: 'Bar stools' },
  { key: 'outdoor', label: 'Outdoor' },
  { key: 'standing', label: 'Standing desks' },
] as const;

const seatingTypeLabel = (key: string) =>
  seatingTypeOptions.find((option) => option.key === key)?.label ?? key;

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
  const [conditionsVisible, setConditionsVisible] = useState(false);
  const [listingVisible, setListingVisible] = useState(false);
  const [communityVisible, setCommunityVisible] = useState(false);
  const [conditions, setConditions] =
    useState<LocationConditions | null>(null);
  const [conditionsRefresh, setConditionsRefresh] = useState(0);
  const [myReportId, setMyReportId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [reviewSheetVisible, setReviewSheetVisible] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsRefresh, setReviewsRefresh] = useState(0);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [reviewToReport, setReviewToReport] = useState<Review | null>(null);
  const [reviewDeleteError, setReviewDeleteError] = useState<string | null>(
    null,
  );
  const [reviewThanks, setReviewThanks] = useState(false);

  const location = locations.find((item) => item.id === id);

  useEffect(() => {
    if (!location) return;

    let active = true;

    fetchLocationConditions(location.slug)
      .then((data) => {
        if (active) setConditions(data);
      })
      .catch(() => {
        if (active) setConditions(null);
      });

    fetchMyLatestReportId(location.slug)
      .then((reportId) => {
        if (active) setMyReportId(reportId);
      })
      .catch(() => {
        if (active) setMyReportId(null);
      });

    fetchReviews(location.slug)
      .then(({ reviews: fetched }) => {
        if (active) setReviews(fetched);
      })
      .catch(() => {
        if (active) setReviews([]);
      });

    return () => {
      active = false;
    };
  }, [location, conditionsRefresh, reviewsRefresh]);

  // Count location views (anonymous, no personal data).
  useEffect(() => {
    if (location) logEvent('location_view', location.slug);
  }, [location]);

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

  const { hours, reopens } = gridHours(location);
  const city = cityFromAddress(location.address);
  const saved = isSaved(location.id);
  const childLibraries = locations.filter(
    (item) => item.parentSlug === location.slug
  );
  const policy =
    location.category === 'Library'
      ? libraryPolicies[city]
      : academicPolicies[location.parentSlug ?? location.slug];
  const policyLabel =
    location.category === 'Library'
      ? `${city} Public Library`
      : 'Community access';

  const policyRows: { icon: IconName; label: string; text: string }[] = [];
  if (policy) {
    if (policy.card) {
      policyRows.push({
        icon: 'book',
        label: 'Library card',
        text: policy.card,
      });
    }
    if (policy.rooms) {
      policyRows.push({
        icon: 'users',
        label: 'Meeting & study rooms',
        text: policy.rooms,
      });
    }
    if (policy.access) {
      policyRows.push({
        icon: 'pin',
        label: 'Visiting',
        text: policy.access,
      });
    }
    if (policy.food) {
      policyRows.push({
        icon: 'coffee',
        label: 'Food & drink',
        text: policy.food,
      });
    }
  }

  const todayIso = localIsoDate();
  const temporaryNote =
    location.temporaryNote &&
    (!location.temporaryNoteUntil || location.temporaryNoteUntil >= todayIso)
      ? location.temporaryNote
      : null;

  const approvedReviews = reviews.filter(
    (review) => review.status === 'approved',
  );
  const averageRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((sum, review) => sum + review.rating, 0) /
        approvedReviews.length
      : null;
  // Approved reviews for everyone; your own pending ones stay visible
  // to you with a badge. Rejected reviews are hidden even from authors.
  const displayableReviews = reviews.filter(
    (review) =>
      review.status === 'approved' ||
      (review.status === 'pending' && review.is_own),
  );
  const visibleReviews = showAllReviews
    ? displayableReviews
    : displayableReviews.slice(0, 3);

  const shareLocation = async () => {
    try {
      await Share.share({
        message: `${location.name} · ${location.address} — found on QuietHaven: https://quiethaven.pages.dev`,
      });
    } catch {
      // The user cancelled the share sheet.
    }
  };

  const deleteReport = async () => {
    if (!myReportId) return;

    setDeleteError(null);

    try {
      await deleteMyReport(myReportId);
      setMyReportId(null);
      setConditionsRefresh((value) => value + 1);
    } catch {
      setDeleteError('Could not delete the report. Try again.');
    }
  };

  const deleteReview = async (reviewId: string) => {
    setReviewDeleteError(null);

    try {
      await deleteMyReview(reviewId);
      setReviewsRefresh((value) => value + 1);
    } catch {
      setReviewDeleteError('Could not delete the review. Try again.');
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
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/')
          }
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
          value={
            conditions?.noise
              ? `${cap(conditions.noise)} · ${formatRelativeTime(conditions.last_reported_at)}`
              : 'No recent reports'
          }
          muted={!conditions?.noise}
          theme={theme}
        />
        <FactRow
          icon="users"
          label="Crowd"
          value={
            conditions?.crowd
              ? `${cap(conditions.crowd)} · ${formatRelativeTime(conditions.last_reported_at)}`
              : 'No recent reports'
          }
          muted={!conditions?.crowd}
          last
          theme={theme}
        />
      </View>

      {temporaryNote && (
        <View
          style={[
            styles.tempNote,
            { backgroundColor: theme.amberSoft, borderColor: theme.amber },
          ]}
        >
          <Icon name="clock" size={13} color={theme.amber} />
          <Text style={[styles.tempNoteText, { color: theme.amber }]}>
            {temporaryNote}
          </Text>
        </View>
      )}

      {hours && reopens && (
        <Text style={[styles.hoursNote, { color: theme.subtext }]}>
          Closed right now. Hours below apply from {formatCheckedDate(reopens)}.
        </Text>
      )}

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

      {location.hoursNote && (
        <Text style={[styles.hoursNote, { color: theme.subtext }]}>
          {location.hoursNote}
        </Text>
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
          {Amenities.filter(({ key }) => {
            // Hide library-centric amenities on Coffee Shops unless actually present
            // (e.g. 1418 Coffee's "1420", Mudleaf's "Mudroom", Rootbound's "Work Room").
            if (
              location.category === 'Coffee Shop' &&
              (key === 'studyRooms' || key === 'computers') &&
              location.amenities[key] !== true
            ) {
              return false;
            }
            return true;
          }).map(({ key, label, icon }) => (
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

      {policy && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Card &amp; rooms
            </Text>
            <Text style={[styles.sectionCount, { color: theme.subtext }]}>
              {policyLabel}
            </Text>
          </View>
          <View
            style={[
              styles.policyCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            {policyRows.map((row, index) => (
              <View key={row.label}>
                {index > 0 && (
                  <View
                    style={[
                      styles.policyDivider,
                      { backgroundColor: theme.border },
                    ]}
                  />
                )}
                <View style={styles.policyRow}>
                  <View
                    style={[
                      styles.policyIcon,
                      { backgroundColor: theme.brandSoft },
                    ]}
                  >
                    <Icon name={row.icon} size={14} color={theme.brand} />
                  </View>
                  <View style={styles.policyBody}>
                    <Text
                      style={[styles.policyLabel, { color: theme.text }]}
                    >
                      {row.label}
                    </Text>
                    <Text
                      style={[styles.policyText, { color: theme.subtext }]}
                    >
                      {row.text}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
          {(policy.card?.includes('?') || policy.rooms?.includes('?')) && (
            <Text style={[styles.dataNote, { color: theme.subtext }]}>
              ? means a detail isn&apos;t confirmed yet.
            </Text>
          )}
        </View>
      )}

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
          {conditions ? (
            <>
              <View style={styles.conditionChips}>
                {conditions.noise && (
                  <ConditionChip
                    icon="volume"
                    label={`Noise: ${cap(conditions.noise)}`}
                  />
                )}
                {conditions.crowd && (
                  <ConditionChip
                    icon="users"
                    label={`Crowd: ${cap(conditions.crowd)}`}
                  />
                )}
                {conditions.seating && (
                  <ConditionChip
                    icon="seat"
                    label={`Seating: ${cap(conditions.seating)}`}
                  />
                )}
                {conditions.wifi_working !== null && (
                  <ConditionChip
                    icon="wifi"
                    label={`Wi-Fi: ${conditions.wifi_working ? 'Working' : 'Not working'}`}
                  />
                )}
                {conditions.outlets_working !== null && (
                  <ConditionChip
                    icon="plug"
                    label={`Outlets: ${conditions.outlets_working ? 'Working' : 'Not working'}`}
                  />
                )}
                {conditions.parking_available != null && (
                  <ConditionChip
                    icon="car"
                    label={`Parking: ${conditions.parking_available ? 'Available' : 'Not available'}`}
                  />
                )}
                {conditions.computers_available != null && (
                  <ConditionChip
                    icon="laptop"
                    label={`Computers: ${conditions.computers_available ? 'Available' : 'Not available'}`}
                  />
                )}
                {conditions.seating_types &&
                  conditions.seating_types.length > 0 && (
                    <ConditionChip
                      icon="seat"
                      label={`Seats: ${conditions.seating_types.map(seatingTypeLabel).join(', ')}`}
                    />
                  )}
              </View>
              <View style={styles.conditionMeta}>
                <Icon name="clock" size={11} color={theme.subtext} />
                <Text
                  style={[
                    styles.conditionMetaText,
                    { color: theme.subtext },
                  ]}
                >
                  {conditions.report_count}{' '}
                  {conditions.report_count === 1 ? 'report' : 'reports'} ·
                  last {formatRelativeTime(conditions.last_reported_at)}
                </Text>
              </View>
            </>
          ) : (
            <>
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
            </>
          )}
          <TouchableOpacity
            accessibilityRole="button"
            style={[styles.ghostButton, { borderColor: theme.border }]}
            onPress={() => setConditionsVisible(true)}
          >
            <Icon name="plus" size={14} color={theme.brand} />
            <Text style={[styles.ghostButtonText, { color: theme.brand }]}>
              {conditions ? 'Update report' : 'Report conditions'}
            </Text>
          </TouchableOpacity>
          {myReportId && (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Delete my report"
              onPress={deleteReport}
              style={styles.deleteReport}
            >
              <Icon name="trash" size={13} color={theme.danger} />
              <Text
                style={[styles.deleteReportText, { color: theme.danger }]}
              >
                Delete my report
              </Text>
            </TouchableOpacity>
          )}
          {deleteError && (
            <Text
              style={[
                styles.deleteReportText,
                styles.deleteReportError,
                { color: theme.amber },
              ]}
            >
              {deleteError}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Reviews
          </Text>
          <Text style={[styles.sectionCount, { color: theme.subtext }]}>
            {averageRating !== null
              ? `${averageRating.toFixed(1)} · ${approvedReviews.length} ${
                  approvedReviews.length === 1 ? 'review' : 'reviews'
                }`
              : 'Visitor reviews'}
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
          {reviewThanks && (
            <Text style={[styles.reviewThanks, { color: theme.brand }]}>
              Thanks! Your review will appear after a quick check.
            </Text>
          )}
          {displayableReviews.length === 0 ? (
            <View style={styles.conditionEmpty}>
              <Icon name="star" size={18} color={theme.subtext} />
              <Text
                style={[
                  styles.conditionEmptyText,
                  { color: theme.subtext },
                ]}
              >
                No reviews yet — be the first to share what it&apos;s like to
                study here.
              </Text>
            </View>
          ) : (
            <>
              {averageRating !== null && (
                <View style={styles.reviewSummary}>
                  <View style={styles.reviewStars}>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Icon
                        key={value}
                        name={
                          value <= Math.round(averageRating)
                            ? 'starFilled'
                            : 'star'
                        }
                        size={16}
                        color={
                          value <= Math.round(averageRating)
                            ? theme.amber
                            : theme.subtext
                        }
                      />
                    ))}
                  </View>
                  <Text
                    style={[styles.reviewSummaryText, { color: theme.text }]}
                  >
                    {averageRating.toFixed(1)} · {approvedReviews.length}{' '}
                    {approvedReviews.length === 1 ? 'review' : 'reviews'}
                  </Text>
                </View>
              )}
              {visibleReviews.map((review, index) => {
                const isOwn = review.is_own;
                return (
                  <View
                    key={review.id}
                    style={[
                      styles.reviewRow,
                      index > 0 && styles.reviewRowDivider,
                    ]}
                  >
                    <View style={styles.reviewRowHeader}>
                      <View style={styles.reviewStars}>
                        {[1, 2, 3, 4, 5].map((value) => (
                          <Icon
                            key={value}
                            name={
                              value <= review.rating ? 'starFilled' : 'star'
                            }
                            size={13}
                            color={
                              value <= review.rating
                                ? theme.amber
                                : theme.subtext
                            }
                          />
                        ))}
                      </View>
                      <Text
                        style={[styles.reviewMeta, { color: theme.subtext }]}
                      >
                        QuietHaven visitor ·{' '}
                        {formatRelativeTime(review.created_at)}
                      </Text>
                      {review.status === 'pending' && (
                        <View
                          style={[
                            styles.reviewPendingChip,
                            { backgroundColor: theme.brandSoft },
                          ]}
                        >
                          <Text
                            style={[
                              styles.reviewPendingText,
                              { color: theme.chipText },
                            ]}
                          >
                            Pending approval
                          </Text>
                        </View>
                      )}
                    </View>
                    {review.body ? (
                      <Text
                        style={[styles.reviewBody, { color: theme.text }]}
                      >
                        {review.body}
                      </Text>
                    ) : null}
                    {review.chips.length > 0 && (
                      <View style={styles.reviewChips}>
                        {review.chips.map((chip) => (
                          <View
                            key={chip}
                            style={[
                              styles.reviewChip,
                              { backgroundColor: theme.brandSoft },
                            ]}
                          >
                            <Icon
                              name="check"
                              size={11}
                              color={theme.chipText}
                            />
                            <Text
                              style={[
                                styles.reviewChipText,
                                { color: theme.chipText },
                              ]}
                            >
                              {chip}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                    <View style={styles.reviewActions}>
                      {isOwn ? (
                        <TouchableOpacity
                          accessibilityRole="button"
                          accessibilityLabel="Delete my review"
                          onPress={() => deleteReview(review.id)}
                          style={styles.reviewAction}
                        >
                          <Icon name="trash" size={13} color={theme.danger} />
                          <Text
                            style={[
                              styles.reviewActionText,
                              { color: theme.danger },
                            ]}
                          >
                            Delete
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          accessibilityRole="button"
                          accessibilityLabel="Report this review"
                          onPress={() => setReviewToReport(review)}
                          style={styles.reviewAction}
                        >
                          <Icon
                            name="flag"
                            size={13}
                            color={theme.subtext}
                          />
                          <Text
                            style={[
                              styles.reviewActionText,
                              { color: theme.subtext },
                            ]}
                          >
                            Report
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                );
              })}
              {displayableReviews.length > 3 && (
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => setShowAllReviews((value) => !value)}
                  style={styles.reviewShowAll}
                >
                  <Text
                    style={[styles.reviewShowAllText, { color: theme.brand }]}
                  >
                    {showAllReviews
                      ? 'Show fewer reviews'
                      : `See all ${displayableReviews.length} reviews`}
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
          <TouchableOpacity
            accessibilityRole="button"
            style={[styles.ghostButton, { borderColor: theme.border }]}
            onPress={() => setReviewSheetVisible(true)}
          >
            <Icon name="plus" size={14} color={theme.brand} />
            <Text style={[styles.ghostButtonText, { color: theme.brand }]}>
              Write a review
            </Text>
          </TouchableOpacity>
          {reviewDeleteError && (
            <Text
              style={[
                styles.deleteReportText,
                styles.deleteReportError,
                { color: theme.amber },
              ]}
            >
              {reviewDeleteError}
            </Text>
          )}
        </View>
      </View>

      {childLibraries.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            More libraries at this college
          </Text>
          <View style={styles.branchList}>
            {childLibraries.map((child) => {
              const today = todayHours(activeHours(child));
              const amenityLabels = Amenities.filter(
                (amenity) => child.amenities[amenity.key]
              )
                .map((amenity) => amenity.label)
                .join(' · ');

              return (
                <TouchableOpacity
                  key={child.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${child.name}`}
                  onPress={() => router.push(`/location/${child.id}`)}
                  style={[
                    styles.branchRow,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <View style={styles.branchInfo}>
                    <Text
                      style={[styles.branchName, { color: theme.text }]}
                    >
                      {child.name}
                    </Text>
                    <Text
                      style={[styles.branchMeta, { color: theme.subtext }]}
                    >
                      {child.address}
                    </Text>
                    <Text
                      style={[styles.branchMeta, { color: theme.subtext }]}
                    >
                      {today ? `Today ${today}` : 'Hours unknown'}
                      {amenityLabels ? ` · ${amenityLabels}` : ''}
                    </Text>
                  </View>
                  <Icon
                    name="chevronRight"
                    size={16}
                    color={theme.subtext}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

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
          onPress={() => setListingVisible(true)}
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
        <TouchableOpacity
          accessibilityRole="button"
          style={[
            styles.reportRow,
            styles.reportRowNext,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
          onPress={() => setCommunityVisible(true)}
        >
          <View
            style={[
              styles.reportIcon,
              { backgroundColor: theme.brandSoft },
            ]}
          >
            <Icon name="users" size={16} color={theme.brand} />
          </View>
          <Text style={[styles.reportText, { color: theme.text }]}>
            Report community content
          </Text>
          <Icon
            name="chevronRight"
            size={15}
            color={theme.subtext}
          />
        </TouchableOpacity>
      </View>

      <ConditionsSheet
        visible={conditionsVisible}
        onClose={() => setConditionsVisible(false)}
        locationSlug={location.slug}
        onSubmitted={(reportId) => {
          setMyReportId(reportId);
          setConditionsRefresh((value) => value + 1);
        }}
      />
      <ListingReportSheet
        visible={listingVisible}
        onClose={() => setListingVisible(false)}
        locationName={location.name}
        address={location.address}
      />
      <ListingReportSheet
        visible={communityVisible}
        onClose={() => setCommunityVisible(false)}
        locationName={location.name}
        title="Report community content"
        subject={`QuietHaven community report: ${location.name}`}
        intro="Does something in the community reports look offensive, spammy or wrong? Tell us and we review every report."
        placeholder="e.g. An offensive note, spam, or a report that looks wrong."
      />
      <WriteReviewSheet
        visible={reviewSheetVisible}
        onClose={() => setReviewSheetVisible(false)}
        locationName={location.name}
        locationSlug={location.slug}
        onSubmitted={() => {
          setReviewThanks(true);
          setShowAllReviews(true);
          setReviewsRefresh((value) => value + 1);
        }}
      />
      <ListingReportSheet
        visible={reviewToReport !== null}
        onClose={() => setReviewToReport(null)}
        locationName={location.name}
        address={location.address}
        extraLines={
          reviewToReport
            ? [
                `Review ID: ${reviewToReport.id}`,
                `Rating: ${reviewToReport.rating} stars`,
              ]
            : undefined
        }
        title="Report a review"
        subject={`QuietHaven review report: ${location.name}`}
        intro={
          reviewToReport
            ? `Review (${reviewToReport.rating} stars, ${formatRelativeTime(
                reviewToReport.created_at,
              )}): "${
                reviewToReport.body ?? '(no written text)'
              }" — tell us why this review should be looked at.`
            : undefined
        }
        placeholder="e.g. Offensive, spammy, or clearly not about this place."
      />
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

type OptionGroupProps = {
  label: string;
  options: string[];
  value: string | null;
  onChange: (value: string) => void;
};

function OptionGroup({
  label,
  options,
  value,
  onChange,
}: OptionGroupProps) {
  const theme = useTheme();

  return (
    <View style={styles.optionGroup}>
      <Text style={[styles.optionLabel, { color: theme.subtext }]}>
        {label}
      </Text>
      <View style={styles.optionRow}>
        {options.map((option) => {
          const active = value === option;

          return (
            <TouchableOpacity
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(option)}
              style={[
                styles.option,
                {
                  backgroundColor: active ? theme.brand : theme.card,
                  borderColor: active ? theme.brand : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  { color: active ? theme.onBrand : theme.text },
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

type ConditionsSheetProps = {
  visible: boolean;
  onClose: () => void;
  locationSlug: string;
  onSubmitted: (reportId: string) => void;
};

function ConditionsSheet({
  visible,
  onClose,
  locationSlug,
  onSubmitted,
}: ConditionsSheetProps) {
  const theme = useTheme();
  const [noise, setNoise] = useState<string | null>(null);
  const [crowd, setCrowd] = useState<string | null>(null);
  const [seating, setSeating] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [wifi, setWifi] = useState<string | null>(null);
  const [outlets, setOutlets] = useState<string | null>(null);
  const [parking, setParking] = useState<string | null>(null);
  const [computers, setComputers] = useState<string | null>(null);
  const [seatingTypes, setSeatingTypes] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const close = () => {
    setNoise(null);
    setCrowd(null);
    setSeating(null);
    setShowDetails(false);
    setWifi(null);
    setOutlets(null);
    setParking(null);
    setComputers(null);
    setSeatingTypes([]);
    setNote('');
    onClose();
  };

  const canShare = Boolean(
    noise ||
      crowd ||
      seating ||
      wifi ||
      outlets ||
      parking ||
      computers ||
      seatingTypes.length > 0
  );

  const share = async () => {
    if (!canShare || submitting) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const reportId = await submitConditionReport({
        locationSlug,
        noise,
        crowd,
        seating,
        wifiWorking:
          wifi === 'Working' ? true : wifi === 'Not working' ? false : null,
        outletsWorking:
          outlets === 'Working'
            ? true
            : outlets === 'Not working'
              ? false
              : null,
        parkingAvailable:
          parking === 'Available'
            ? true
            : parking === 'Not available'
              ? false
              : null,
        computersAvailable:
          computers === 'Available'
            ? true
            : computers === 'Not available'
              ? false
              : null,
        seatingTypes,
        note,
      });

      close();
      onSubmitted(reportId);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not send the report.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet visible={visible} onClose={close}>
      <View style={styles.sheetHeader}>
        <Text style={[styles.sheetTitle, { color: theme.text }]}>
          What&apos;s it like right now?
        </Text>
        <TouchableOpacity
          accessibilityLabel="Close conditions report"
          onPress={close}
          style={styles.sheetClose}
        >
          <Icon name="x" size={18} color={theme.subtext} />
        </TouchableOpacity>
      </View>
      <Text style={[styles.sheetSub, { color: theme.subtext }]}>
        Takes about five seconds. Reports expire automatically.
      </Text>

      <OptionGroup
        label="NOISE"
        options={['Quiet', 'Moderate', 'Lively']}
        value={noise}
        onChange={setNoise}
      />
      <OptionGroup
        label="CROWD"
        options={['Low', 'Moderate', 'High']}
        value={crowd}
        onChange={setCrowd}
      />
      <OptionGroup
        label="SEATING"
        options={['Plenty', 'Limited', 'None']}
        value={seating}
        onChange={setSeating}
      />

      <View style={styles.optionGroup}>
        <View style={styles.seatingTypeHeader}>
          <Text style={[styles.optionLabel, { color: theme.subtext }]}>
            SEATING TYPE (OPTIONAL)
          </Text>
          <Text style={[styles.seatingTypeHint, { color: theme.subtext }]}>
            Pick all that apply
          </Text>
        </View>
        <View style={styles.optionRow}>
          {seatingTypeOptions.map(({ key, label }) => {
            const active = seatingTypes.includes(key);

            return (
              <TouchableOpacity
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() =>
                  setSeatingTypes((current) =>
                    current.includes(key)
                      ? current.filter((item) => item !== key)
                      : [...current, key]
                  )
                }
                style={[
                  styles.option,
                  {
                    backgroundColor: active ? theme.brand : theme.card,
                    borderColor: active ? theme.brand : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: active ? theme.onBrand : theme.text },
                  ]}
                >
                  {active ? `✓ ${label}` : label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ expanded: showDetails }}
        onPress={() => setShowDetails((value) => !value)}
        style={styles.detailsToggle}
      >
        <Text style={[styles.detailsToggleText, { color: theme.brand }]}>
          {showDetails ? 'Hide details' : 'Add details (optional)'}
        </Text>
        <Icon
          name={showDetails ? 'chevronUp' : 'chevronDown'}
          size={13}
          color={theme.brand}
        />
      </TouchableOpacity>

      {showDetails && (
        <>
          <OptionGroup
            label="WI-FI"
            options={['Working', 'Not working']}
            value={wifi}
            onChange={setWifi}
          />
          <OptionGroup
            label="OUTLETS"
            options={['Working', 'Not working']}
            value={outlets}
            onChange={setOutlets}
          />
          <OptionGroup
            label="PARKING"
            options={['Available', 'Not available']}
            value={parking}
            onChange={setParking}
          />
          <OptionGroup
            label="COMPUTERS"
            options={['Available', 'Not available']}
            value={computers}
            onChange={setComputers}
          />
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Anything else? (optional)"
            placeholderTextColor={theme.subtext}
            multiline
            style={[
              styles.sheetInput,
              {
                color: theme.text,
                borderColor: theme.border,
                backgroundColor: theme.background,
              },
            ]}
          />
        </>
      )}

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ disabled: !canShare || submitting }}
        onPress={share}
        style={[
          styles.sheetPrimary,
          {
            backgroundColor:
              canShare && !submitting ? theme.brand : theme.brandSoft,
          },
        ]}
      >
        {submitting ? (
          <ActivityIndicator color={theme.onBrand} />
        ) : (
          <Text
            style={[
              styles.sheetPrimaryText,
              { color: canShare ? theme.onBrand : theme.chipText },
            ]}
          >
            Share report
          </Text>
        )}
      </TouchableOpacity>
      {submitError && (
        <Text style={[styles.reportError, { color: theme.amber }]}>
          {submitError}
        </Text>
      )}
      <Text style={[styles.sheetNote, { color: theme.subtext }]}>
        Reports are public and expire after 3 hours. Please only report
        what you can see.
      </Text>
    </Sheet>
  );
}

function ConditionChip({ icon, label }: { icon: IconName; label: string }) {
  const theme = useTheme();

  return (
    <View
      style={[styles.conditionChip, { backgroundColor: theme.brandSoft }]}
    >
      <Icon name={icon} size={12} color={theme.brand} />
      <Text style={[styles.conditionChipText, { color: theme.chipText }]}>
        {label}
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
  hoursNote: {
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16.5,
    marginTop: 7,
  },
  tempNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    marginBottom: 10,
  },
  tempNoteText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16.5,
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
  conditionChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  conditionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  conditionChipText: {
    fontFamily: Fonts.semibold,
    fontSize: 11.6,
  },
  conditionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 9,
  },
  conditionMetaText: {
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16,
  },
  reportError: {
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16,
    marginTop: 10,
    textAlign: 'center',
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
  deleteReport: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'center',
    marginTop: 9,
  },
  deleteReportText: {
    fontFamily: Fonts.body,
    fontSize: 11.6,
  },
  deleteReportError: {
    textAlign: 'center',
    marginTop: 4,
  },
  branchList: {
    gap: 8,
  },
  branchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderWidth: 1,
    borderRadius: 12,
  },
  branchInfo: {
    flex: 1,
  },
  branchName: {
    fontFamily: Fonts.semibold,
    fontSize: 14.3,
  },
  branchMeta: {
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16,
    marginTop: 2,
  },
  reportRowNext: {
    marginTop: 8,
  },
  policyCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
  },
  policyRow: {
    flexDirection: 'row',
    gap: 10,
  },
  policyIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  policyBody: {
    flex: 1,
    minWidth: 0,
  },
  policyLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 13.2,
  },
  policyText: {
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16.5,
    marginTop: 2,
  },
  policyDivider: {
    height: 1,
    marginVertical: 11,
    marginLeft: 40,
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
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sheetTitle: {
    flex: 1,
    fontFamily: Fonts.displayBold,
    fontSize: 20.9,
    letterSpacing: -0.3,
  },
  sheetClose: {
    padding: 4,
  },
  sheetSub: {
    fontFamily: Fonts.body,
    fontSize: 12.7,
    lineHeight: 18.7,
    marginTop: 5,
    marginBottom: 14,
  },
  optionGroup: {
    marginTop: 10,
  },
  optionLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 11.6,
    letterSpacing: 0.4,
    marginBottom: 7,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  option: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderWidth: 1,
    borderRadius: 10,
  },
  optionText: {
    fontFamily: Fonts.semibold,
    fontSize: 13.2,
  },
  seatingTypeHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  seatingTypeHint: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
  },
  detailsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 14,
    alignSelf: 'flex-start',
  },
  detailsToggleText: {
    fontFamily: Fonts.semibold,
    fontSize: 12.7,
  },
  sheetInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    minHeight: 64,
    fontFamily: Fonts.body,
    fontSize: 13.8,
  },
  sheetPrimary: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    marginTop: 20,
  },
  sheetPrimaryText: {
    fontFamily: Fonts.bold,
    fontSize: 14.3,
  },
  sheetNote: {
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 10,
  },
  reviewThanks: {
    fontFamily: Fonts.semibold,
    fontSize: 12.7,
    marginBottom: 10,
  },
  reviewSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  reviewStars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  reviewSummaryText: {
    fontFamily: Fonts.semibold,
    fontSize: 13.8,
  },
  reviewRow: {
    paddingTop: 12,
  },
  reviewRowDivider: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.08)',
    marginTop: 12,
  },
  reviewRowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
  },
  reviewMeta: {
    fontFamily: Fonts.body,
    fontSize: 11,
  },
  reviewPendingChip: {
    borderRadius: 999,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  reviewPendingText: {
    fontFamily: Fonts.semibold,
    fontSize: 10.5,
  },
  reviewBody: {
    fontFamily: Fonts.body,
    fontSize: 13.8,
    lineHeight: 19.5,
    marginTop: 7,
  },
  reviewChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  reviewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  reviewChipText: {
    fontFamily: Fonts.body,
    fontSize: 11,
  },
  reviewActions: {
    flexDirection: 'row',
    marginTop: 8,
  },
  reviewAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingRight: 8,
  },
  reviewActionText: {
    fontFamily: Fonts.semibold,
    fontSize: 11.6,
  },
  reviewShowAll: {
    alignSelf: 'center',
    marginTop: 12,
    paddingVertical: 4,
  },
  reviewShowAllText: {
    fontFamily: Fonts.semibold,
    fontSize: 12.7,
  },
});
