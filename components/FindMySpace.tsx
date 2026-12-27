import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Fonts } from '../constants/Typography';
import { locations } from '../data/locations';
import { useTheme } from '../hooks/useTheme';
import {
  diagnoseNoMatches,
  formatBudgetLabel,
  formatDurationLabel,
  matchLocations,
  type AmenityKey,
  type MatcherActivityKey,
  type MatchRequest,
} from '../lib/matcher';
import { Icon, type IconName } from './Icon';
import { LocationCard } from './LocationCard';

type ActivityOption = {
  key: MatcherActivityKey;
  label: string;
  icon: IconName;
};

const ACTIVITY_OPTIONS: ActivityOption[] = [
  { key: 'quiet', label: 'Quiet study', icon: 'volume' },
  { key: 'remote', label: 'Remote work', icon: 'laptop' },
  { key: 'group', label: 'Group study', icon: 'users' },
  { key: 'calls', label: 'Video calls', icon: 'video' },
  { key: 'reading', label: 'Reading', icon: 'book' },
  { key: 'relax', label: 'Just relax', icon: 'coffee' },
];

type AmenityOption = {
  key: AmenityKey;
  label: string;
  icon: IconName;
};

// Ordered 3-2-2 rows matching the finalized concept mockup.
const AMENITY_ROW_1: AmenityOption[] = [
  { key: 'wifi', label: 'Wi-Fi', icon: 'wifi' },
  { key: 'outlets', label: 'Outlets', icon: 'plug' },
  { key: 'seating', label: 'Seating', icon: 'seat' },
];
const AMENITY_ROW_2: AmenityOption[] = [
  { key: 'restrooms', label: 'Restrooms', icon: 'restroom' },
  { key: 'parking', label: 'Parking', icon: 'car' },
];
const AMENITY_ROW_3: AmenityOption[] = [
  { key: 'studyRooms', label: 'Study rooms', icon: 'book' },
  { key: 'computers', label: 'Computers', icon: 'laptop' },
];

const AMENITY_LABELS: Record<AmenityKey, string> = {
  wifi: 'Wi-Fi',
  outlets: 'Outlets',
  seating: 'Seating',
  restrooms: 'Restrooms',
  parking: 'Parking',
  studyRooms: 'Study rooms',
  computers: 'Computers',
};

const AMENITY_ICONS: Record<AmenityKey, IconName> = {
  wifi: 'wifi',
  outlets: 'plug',
  seating: 'seat',
  restrooms: 'restroom',
  parking: 'car',
  studyRooms: 'book',
  computers: 'laptop',
};

function parseWholeNumber(raw: string, fallback = 0) {
  const cleaned = raw.replace(/[^0-9]/g, '');
  if (!cleaned) return fallback;
  const value = parseInt(cleaned, 10);
  return Number.isFinite(value) ? value : fallback;
}

export function FindMySpace() {
  const theme = useTheme();
  const [step, setStep] = useState<'setup' | 'results'>('setup');
  const [includeClosed, setIncludeClosed] = useState(false);

  const [activity, setActivity] = useState<MatcherActivityKey>('quiet');
  const [hoursInput, setHoursInput] = useState('2');
  const [minutesInput, setMinutesInput] = useState('30');
  const [untilClose, setUntilClose] = useState(false);

  const [budgetMode, setBudgetMode] = useState<'free' | 'range'>('range');
  const [minBudgetInput, setMinBudgetInput] = useState('0');
  const [maxBudgetInput, setMaxBudgetInput] = useState('5');

  const [mustHaves, setMustHaves] = useState<AmenityKey[]>([
    'wifi',
    'outlets',
    'seating',
  ]);

  const request: MatchRequest = useMemo(() => {
    const h = Math.min(24, Math.max(0, parseWholeNumber(hoursInput, 0)));
    const m = Math.min(59, Math.max(0, parseWholeNumber(minutesInput, 0)));
    const totalMinutes = h * 60 + m;
    const min = Math.max(0, parseWholeNumber(minBudgetInput, 0));
    const maxRaw = maxBudgetInput.replace(/[^0-9]/g, '');
    const max = maxRaw ? parseInt(maxRaw, 10) : null;

    return {
      activity,
      durationMinutes: untilClose || totalMinutes === 0 ? null : totalMinutes,
      budgetMode,
      minBudget: budgetMode === 'free' ? 0 : min,
      maxBudget: budgetMode === 'free' ? 0 : max,
      mustHaves,
    };
  }, [
    activity,
    hoursInput,
    minutesInput,
    untilClose,
    budgetMode,
    minBudgetInput,
    maxBudgetInput,
    mustHaves,
  ]);

  const matches = useMemo(
    () =>
      step === 'results'
        ? matchLocations(locations, request, new Date(), { includeClosed })
        : [],
    [step, request, includeClosed]
  );

  const diagnosis = useMemo(
    () =>
      step === 'results' && matches.length === 0
        ? diagnoseNoMatches(locations, request)
        : null,
    [step, matches.length, request]
  );

  const toggleMustHave = (key: AmenityKey) => {
    setMustHaves((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    );
  };

  const activityLabel =
    ACTIVITY_OPTIONS.find((item) => item.key === activity)?.label ??
    'Quiet study';

  const summaryMain = `${activityLabel} · ${formatDurationLabel(
    request.durationMinutes
  )} · ${formatBudgetLabel(request)}`;

  const summarySub =
    mustHaves.length > 0
      ? `Must-haves: ${mustHaves.map((k) => AMENITY_LABELS[k]).join(', ')}`
      : 'No required amenities selected.';

  const renderAmenityChip = (option: AmenityOption) => {
    const active = mustHaves.includes(option.key);
    return (
      <TouchableOpacity
        key={option.key}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => toggleMustHave(option.key)}
        style={[
          styles.amenityChip,
          {
            backgroundColor: active ? theme.brand : theme.card,
            borderColor: active ? theme.brand : theme.border,
          },
        ]}
      >
        <Icon
          name={active ? 'check' : 'plus'}
          size={12}
          color={active ? theme.onBrand : theme.brand}
        />
        <Icon
          name={option.icon}
          size={13}
          color={active ? theme.onBrand : theme.brand}
        />
        <Text
          numberOfLines={1}
          style={[
            styles.amenityChipText,
            { color: active ? theme.onBrand : theme.subtext },
          ]}
        >
          {option.label}
        </Text>
      </TouchableOpacity>
    );
  };

  if (step === 'results') {
    const hasMatches = matches.length > 0;
    const canRelaxDuration = (diagnosis?.relaxDurationCount ?? 0) > 0;
    const canRelaxBudget = (diagnosis?.relaxBudgetCount ?? 0) > 0;
    const bestAmenity = diagnosis?.bestAmenityToRemove ?? null;
    const closedMatches = diagnosis?.closedMatches ?? 0;
    const tooSoonMatches = diagnosis?.tooSoonMatches ?? 0;
    const goToSetup = () => {
      setIncludeClosed(false);
      setStep('setup');
    };

    const emptyMessage =
      closedMatches > 0 && tooSoonMatches === 0
        ? `${closedMatches} ${closedMatches === 1 ? 'place matches' : 'places match'} your filters, but ${closedMatches === 1 ? "it's" : "they're"} closed right now (holiday or outside hours).`
        : tooSoonMatches > 0
          ? `${tooSoonMatches} open ${tooSoonMatches === 1 ? 'place matches' : 'places match'} your filters, but ${tooSoonMatches === 1 ? 'closes' : 'close'} before your session ends.`
          : 'No places matched your current filters yet.';

    return (
      <View style={styles.wrapper}>
        <View style={styles.backRow}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Back to request"
            onPress={goToSetup}
            style={[
              styles.roundBtn,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <Icon name="chevronLeft" size={20} color={theme.text} />
          </TouchableOpacity>
          {hasMatches && (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={goToSetup}
              style={styles.editLink}
            >
              <Icon name="sliders" size={15} color={theme.brand} />
              <Text style={[styles.editLinkText, { color: theme.brand }]}>
                Edit request
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={[styles.resultsTitle, { color: theme.text }]}>
          {hasMatches
            ? includeClosed
              ? 'Matching places'
              : 'Places that fit'
            : 'No confirmed matches yet'}
        </Text>

        <View
          style={[
            styles.summaryStrip,
            { backgroundColor: theme.brandSoft },
          ]}
        >
          <Icon name="compass" size={17} color={theme.brand} />
          <View style={styles.summaryTextWrap}>
            <Text style={[styles.summaryMain, { color: theme.chipText }]}>
              {summaryMain}
            </Text>
            <Text style={[styles.summarySub, { color: theme.chipText }]}>
              {includeClosed
                ? 'Including places closed right now (sorted by next opening).'
                : summarySub}
            </Text>
            {request.budgetMode === 'range' && (
              <Text style={[styles.summarySub, { color: theme.chipText }]}>
                Price range is a preference, not a spending cap. Most costs are unconfirmed.
              </Text>
            )}
          </View>
        </View>

        {hasMatches ? (
          <>
            <View style={styles.matchesHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                {includeClosed ? 'Matching places' : 'Places that fit'}
              </Text>
              <Text style={[styles.resultCount, { color: theme.subtext }]}>
                {matches.length} {matches.length === 1 ? 'place' : 'places'}
              </Text>
            </View>
            {matches.map(({ location }) => (
              <LocationCard
                key={location.id}
                location={location}
                onPress={() => router.push(`/location/${location.id}`)}
              />
            ))}
          </>
        ) : (
          <>
            <View
              style={[
                styles.emptyCard,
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
                <Icon
                  name={closedMatches > 0 ? 'clock' : 'search'}
                  size={24}
                  color={theme.brand}
                />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                {closedMatches > 0
                  ? 'Matching places are closed right now'
                  : 'Nothing we checked fits — yet'}
              </Text>
              <Text style={[styles.emptyText, { color: theme.subtext }]}>
                {emptyMessage}
              </Text>
              {closedMatches > 0 && (
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => setIncludeClosed(true)}
                  style={[
                    styles.showClosedBtn,
                    { backgroundColor: theme.brand },
                  ]}
                >
                  <Icon name="clock" size={14} color={theme.onBrand} />
                  <Text
                    style={[
                      styles.showClosedBtnText,
                      { color: theme.onBrand },
                    ]}
                  >
                    See when they open next
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {(bestAmenity || canRelaxDuration || canRelaxBudget) && (
              <>
                <Text
                  style={[
                    styles.sectionTitle,
                    styles.relaxHeading,
                    { color: theme.text },
                  ]}
                >
                  Try relaxing one thing
                </Text>

                {bestAmenity && (
                  <View
                    style={[
                      styles.suggestCard,
                      {
                        backgroundColor: theme.card,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <View style={styles.suggestTop}>
                      <View
                        style={[
                          styles.suggestTile,
                          { backgroundColor: theme.brandSoft },
                        ]}
                      >
                        <Icon
                          name={AMENITY_ICONS[bestAmenity.key]}
                          size={17}
                          color={theme.brand}
                        />
                      </View>
                      <View style={styles.suggestBody}>
                        <Text
                          style={[
                            styles.suggestTitle,
                            { color: theme.text },
                          ]}
                        >
                          Turn off &ldquo;{AMENITY_LABELS[bestAmenity.key]}&rdquo;
                        </Text>
                        <Text
                          style={[
                            styles.suggestText,
                            { color: theme.subtext },
                          ]}
                        >
                          Shows {bestAmenity.count} open{' '}
                          {bestAmenity.count === 1 ? 'place' : 'places'} (any
                          unconfirmed details stay flagged with a ?).
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      accessibilityRole="button"
                      onPress={() => toggleMustHave(bestAmenity.key)}
                      style={[
                        styles.relaxBtn,
                        {
                          backgroundColor: theme.card,
                          borderColor: theme.brand,
                        },
                      ]}
                    >
                      <Icon name="x" size={12} color={theme.brand} />
                      <Text
                        style={[styles.relaxBtnText, { color: theme.brand }]}
                      >
                        Remove must-have
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {canRelaxDuration && (
                  <View
                    style={[
                      styles.suggestCard,
                      {
                        backgroundColor: theme.card,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <View style={styles.suggestTop}>
                      <View
                        style={[
                          styles.suggestTile,
                          { backgroundColor: theme.brandSoft },
                        ]}
                      >
                        <Icon name="clock" size={17} color={theme.brand} />
                      </View>
                      <View style={styles.suggestBody}>
                        <Text
                          style={[
                            styles.suggestTitle,
                            { color: theme.text },
                          ]}
                        >
                          Shorten duration to 1 hour
                        </Text>
                        <Text
                          style={[
                            styles.suggestText,
                            { color: theme.subtext },
                          ]}
                        >
                          Shows {diagnosis?.relaxDurationCount} open{' '}
                          {diagnosis?.relaxDurationCount === 1
                            ? 'place'
                            : 'places'}{' '}
                          for at least an hour.
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      accessibilityRole="button"
                      onPress={() => {
                        setUntilClose(false);
                        setHoursInput('1');
                        setMinutesInput('0');
                      }}
                      style={[
                        styles.relaxBtn,
                        {
                          backgroundColor: theme.card,
                          borderColor: theme.brand,
                        },
                      ]}
                    >
                      <Icon name="check" size={12} color={theme.brand} />
                      <Text
                        style={[styles.relaxBtnText, { color: theme.brand }]}
                      >
                        Use 1 hour instead
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {canRelaxBudget && (
                  <View
                    style={[
                      styles.suggestCard,
                      {
                        backgroundColor: theme.card,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <View style={styles.suggestTop}>
                      <View
                        style={[
                          styles.suggestTile,
                          { backgroundColor: theme.brandSoft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dollarTileText,
                            { color: theme.brand },
                          ]}
                        >
                          $
                        </Text>
                      </View>
                      <View style={styles.suggestBody}>
                        <Text
                          style={[
                            styles.suggestTitle,
                            { color: theme.text },
                          ]}
                        >
                          Raise your max budget
                        </Text>
                        <Text
                          style={[
                            styles.suggestText,
                            { color: theme.subtext },
                          ]}
                        >
                          Shows {diagnosis?.relaxBudgetCount} open{' '}
                          {diagnosis?.relaxBudgetCount === 1
                            ? 'place'
                            : 'places'}{' '}
                          (cafés may expect a purchase).
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      accessibilityRole="button"
                      onPress={() => {
                        setBudgetMode('range');
                        setMinBudgetInput('0');
                        setMaxBudgetInput('10');
                      }}
                      style={[
                        styles.relaxBtn,
                        {
                          backgroundColor: theme.card,
                          borderColor: theme.brand,
                        },
                      ]}
                    >
                      <Icon name="check" size={12} color={theme.brand} />
                      <Text
                        style={[styles.relaxBtnText, { color: theme.brand }]}
                      >
                        Up to $10 instead
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}

            <TouchableOpacity
              accessibilityRole="button"
              onPress={goToSetup}
              style={[
                styles.againBtn,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}
            >
              <Icon name="sliders" size={15} color={theme.brand} />
              <Text style={[styles.againBtnText, { color: theme.brand }]}>
                Edit my request
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.sectionTitle, styles.firstSection, { color: theme.text }]}>
        What are you doing?
      </Text>
      <View style={styles.activityGrid}>
        {ACTIVITY_OPTIONS.map((option) => {
          const active = activity === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setActivity(option.key)}
              style={[
                styles.activityCard,
                {
                  backgroundColor: active ? theme.brandSoft : theme.card,
                  borderColor: active ? theme.brand : theme.border,
                },
              ]}
            >
              <View
                style={[
                  styles.activityTile,
                  {
                    backgroundColor: active ? theme.brand : theme.brandSoft,
                  },
                ]}
              >
                <Icon
                  name={option.icon}
                  size={17}
                  color={active ? theme.onBrand : theme.brand}
                />
              </View>
              <Text
                numberOfLines={1}
                style={[styles.activityLabel, { color: theme.text }]}
              >
                {option.label}
              </Text>
              {active && (
                <View
                  style={[
                    styles.pickDot,
                    { backgroundColor: theme.brand },
                  ]}
                >
                  <Icon name="check" size={10} color={theme.onBrand} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        How long?
      </Text>
      <View style={styles.durationRow}>
        <View
          style={[
            styles.durationFields,
            untilClose && styles.durationDisabled,
          ]}
        >
          <View
            style={[
              styles.durationField,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <TextInput
              accessibilityLabel="Hours"
              keyboardType="number-pad"
              value={hoursInput}
              onChangeText={(value) => {
                setHoursInput(value);
                if (untilClose) setUntilClose(false);
              }}
              style={[styles.durationInput, { color: theme.text }]}
              maxLength={2}
            />
            <Text style={[styles.durationUnit, { color: theme.subtext }]}>
              hr
            </Text>
          </View>
          <View
            style={[
              styles.durationField,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <TextInput
              accessibilityLabel="Minutes"
              keyboardType="number-pad"
              value={minutesInput}
              onChangeText={(value) => {
                setMinutesInput(value);
                if (untilClose) setUntilClose(false);
              }}
              style={[styles.durationInput, { color: theme.text }]}
              maxLength={2}
            />
            <Text style={[styles.durationUnit, { color: theme.subtext }]}>
              min
            </Text>
          </View>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: untilClose }}
          onPress={() => setUntilClose((current) => !current)}
          style={[
            styles.untilChip,
            {
              backgroundColor: untilClose ? theme.brand : theme.card,
              borderColor: untilClose ? theme.brand : theme.border,
            },
          ]}
        >
          <Text
            style={[
              styles.untilChipText,
              { color: untilClose ? theme.onBrand : theme.subtext },
            ]}
          >
            Until close
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeadRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Budget
        </Text>
        <Text style={[styles.sectionHint, { color: theme.subtext }]}>
          Per visit
        </Text>
      </View>
      <View style={styles.budgetModeRow}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: budgetMode === 'free' }}
          onPress={() => setBudgetMode('free')}
          style={[
            styles.budgetChip,
            {
              backgroundColor:
                budgetMode === 'free' ? theme.brand : theme.card,
              borderColor:
                budgetMode === 'free' ? theme.brand : theme.border,
            },
          ]}
        >
          {budgetMode === 'free' && (
            <Icon name="check" size={12} color={theme.onBrand} />
          )}
          <Text
            style={[
              styles.budgetChipText,
              {
                color:
                  budgetMode === 'free' ? theme.onBrand : theme.subtext,
              },
            ]}
          >
            Free
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: budgetMode === 'range' }}
          onPress={() => setBudgetMode('range')}
          style={[
            styles.budgetChip,
            styles.budgetChipWide,
            {
              backgroundColor:
                budgetMode === 'range' ? theme.brand : theme.card,
              borderColor:
                budgetMode === 'range' ? theme.brand : theme.border,
            },
          ]}
        >
          {budgetMode === 'range' && (
            <Icon name="check" size={12} color={theme.onBrand} />
          )}
          <Text
            style={[
              styles.budgetChipText,
              {
                color:
                  budgetMode === 'range' ? theme.onBrand : theme.subtext,
              },
            ]}
          >
            Pick a price range
          </Text>
        </TouchableOpacity>
      </View>

      {budgetMode === 'range' && (
        <View style={styles.budgetRangeRow}>
          <View
            style={[
              styles.moneyField,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={[styles.moneyLabel, { color: theme.subtext }]}>
              MIN $
            </Text>
            <View style={styles.moneyInputRow}>
              <Text style={[styles.moneySign, { color: theme.subtext }]}>
                $
              </Text>
              <TextInput
                accessibilityLabel="Minimum budget in dollars"
                keyboardType="number-pad"
                value={minBudgetInput}
                onChangeText={setMinBudgetInput}
                style={[styles.moneyInput, { color: theme.text }]}
                placeholder="0"
                placeholderTextColor={theme.faint}
              />
            </View>
          </View>
          <Text style={[styles.budgetDash, { color: theme.subtext }]}>—</Text>
          <View
            style={[
              styles.moneyField,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={[styles.moneyLabel, { color: theme.subtext }]}>
              MAX $
            </Text>
            <View style={styles.moneyInputRow}>
              <Text style={[styles.moneySign, { color: theme.subtext }]}>
                $
              </Text>
              <TextInput
                accessibilityLabel="Maximum budget in dollars"
                keyboardType="number-pad"
                value={maxBudgetInput}
                onChangeText={setMaxBudgetInput}
                style={[styles.moneyInput, { color: theme.text }]}
                placeholder="0"
                placeholderTextColor={theme.faint}
              />
            </View>
          </View>
        </View>
      )}
      <Text style={[styles.budgetCaption, { color: theme.subtext }]}>
        A price range is a preference, not a spending cap. Most location costs
        are unconfirmed; cafés may expect a purchase. Free shows library
        locations that are free to enter, though optional services or room
        reservations may cost extra.
      </Text>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Must-have amenities
      </Text>
      <View style={styles.amenityRows}>
        <View style={styles.amenityGridRow}>
          {AMENITY_ROW_1.map(renderAmenityChip)}
        </View>
        <View style={styles.amenityGridRow}>
          {AMENITY_ROW_2.map(renderAmenityChip)}
        </View>
        <View style={styles.amenityGridRow}>
          {AMENITY_ROW_3.map(renderAmenityChip)}
        </View>
      </View>

      <View style={styles.microNoteRow}>
        <Icon name="help" size={13} color={theme.subtext} />
        <Text style={[styles.microNote, { color: theme.subtext }]}>
          Places without confirmed details stay visible with a ?
        </Text>
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        onPress={() => {
          setIncludeClosed(false);
          setStep('results');
        }}
        style={[
          styles.primaryBtn,
          { backgroundColor: theme.brand },
        ]}
      >
        <Icon name="compass" size={17} color={theme.onBrand} />
        <Text style={[styles.primaryBtnText, { color: theme.onBrand }]}>
          Find my space
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 6,
  },
  firstSection: {
    marginTop: 10,
  },
  sectionHeadRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: Fonts.displayBold,
    fontSize: 16,
    letterSpacing: -0.2,
    marginTop: 18,
    marginBottom: 8,
  },
  sectionHint: {
    fontFamily: Fonts.medium,
    fontSize: 11.5,
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activityCard: {
    width: '48.5%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 10,
    paddingVertical: 10,
    position: 'relative',
  },
  activityTile: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityLabel: {
    flex: 1,
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  pickDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  durationFields: {
    flex: 1.35,
    flexDirection: 'row',
    gap: 6,
  },
  durationDisabled: {
    opacity: 0.45,
  },
  durationField: {
    flex: 1,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
  },
  durationInput: {
    width: 34,
    fontFamily: Fonts.bold,
    fontSize: 15,
    textAlign: 'center',
    padding: 0,
  },
  durationUnit: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  untilChip: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  untilChipText: {
    fontFamily: Fonts.semibold,
    fontSize: 12.7,
  },
  budgetModeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  budgetChip: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  budgetChipWide: {
    flex: 1.5,
  },
  budgetChipText: {
    fontFamily: Fonts.semibold,
    fontSize: 12.7,
  },
  budgetRangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 9,
  },
  moneyField: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  moneyLabel: {
    fontFamily: Fonts.bold,
    fontSize: 9.5,
    letterSpacing: 0.3,
  },
  moneyInputRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
    marginTop: 2,
  },
  moneySign: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
  moneyInput: {
    flex: 1,
    fontFamily: Fonts.bold,
    fontSize: 16,
    padding: 0,
  },
  budgetDash: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
  budgetCaption: {
    fontFamily: Fonts.body,
    fontSize: 11.4,
    lineHeight: 16,
    marginTop: 8,
  },
  amenityRows: {
    gap: 7,
  },
  amenityGridRow: {
    flexDirection: 'row',
    gap: 7,
  },
  amenityChip: {
    flex: 1,
    height: 36,
    borderWidth: 1,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 6,
  },
  amenityChipText: {
    fontFamily: Fonts.semibold,
    fontSize: 11.8,
  },
  microNoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  microNote: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 11.6,
    lineHeight: 16,
  },
  primaryBtn: {
    marginTop: 18,
    height: 46,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 14.5,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 10,
  },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  editLinkText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  resultsTitle: {
    fontFamily: Fonts.displayBold,
    fontSize: 25,
    letterSpacing: -0.5,
    lineHeight: 28,
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 10,
  },
  summaryTextWrap: {
    flex: 1,
  },
  summaryMain: {
    fontFamily: Fonts.bold,
    fontSize: 13.3,
    lineHeight: 18,
  },
  summarySub: {
    fontFamily: Fonts.body,
    fontSize: 11.8,
    lineHeight: 16,
    marginTop: 1,
    opacity: 0.85,
  },
  matchesHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  resultCount: {
    fontFamily: Fonts.semibold,
    fontSize: 11.6,
  },
  emptyCard: {
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 18,
    marginTop: 12,
  },
  emptyIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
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
    marginTop: 6,
  },
  showClosedBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  showClosedBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 12.8,
  },
  relaxHeading: {
    marginTop: 16,
  },
  suggestCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginBottom: 9,
    gap: 10,
  },
  suggestTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
  },
  suggestTile: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dollarTileText: {
    fontFamily: Fonts.bold,
    fontSize: 17,
  },
  suggestBody: {
    flex: 1,
  },
  suggestTitle: {
    fontFamily: Fonts.bold,
    fontSize: 13.8,
    lineHeight: 18,
  },
  suggestText: {
    fontFamily: Fonts.body,
    fontSize: 12.2,
    lineHeight: 17,
    marginTop: 2,
  },
  relaxBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  relaxBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 12.6,
  },
  againBtn: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  againBtnText: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
});
