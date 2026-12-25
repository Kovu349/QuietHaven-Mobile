import type { Location } from '../data/types';
import { activeHours, openStatusForLocation } from './format';

export type MatcherActivityKey =
  | 'quiet'
  | 'remote'
  | 'group'
  | 'calls'
  | 'reading'
  | 'relax';

export type AmenityKey = keyof Location['amenities'];

export type BudgetMode = 'free' | 'range';

export type MatchRequest = {
  activity: MatcherActivityKey;
  /** Duration in minutes, or null for "Until close". */
  durationMinutes: number | null;
  budgetMode: BudgetMode;
  minBudget: number;
  maxBudget: number | null;
  mustHaves: AmenityKey[];
};

export type MatchResult = {
  location: Location;
  /** Must-haves whose value is null (unknown) rather than true. */
  unknownMustHaves: AmenityKey[];
};

const dayKeys = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

const timePattern =
  /^(\d{1,2}):(\d{2}) (AM|PM)–(\d{1,2}):(\d{2}) (AM|PM)$/;

function parseMinutes(hour: string, minute: string, suffix: string) {
  return ((Number(hour) % 12) + (suffix === 'PM' ? 12 : 0)) * 60 + Number(minute);
}

/**
 * Minutes remaining until today's closing time when the place is open right
 * now. Returns null if hours are unknown or the place is closed; returns
 * Infinity for 24-hour locations.
 */
export function minutesUntilClose(
  location: Location,
  now: Date = new Date()
): number | null {
  const status = openStatusForLocation(location, now);
  if (!status || !status.open) return null;

  const hours = activeHours(location, now);
  if (!hours) return null;

  const value = hours[dayKeys[now.getDay()]];
  if (!value || value === 'Closed') return null;
  if (value === '24 hours') return Infinity;

  const match = value.match(timePattern);
  if (!match) return null;

  const opens = parseMinutes(match[1], match[2], match[3]);
  const closes = parseMinutes(match[4], match[5], match[6]);
  const current = now.getHours() * 60 + now.getMinutes();

  if (closes <= opens) {
    // Overnight (e.g. 12:00 PM–2:00 AM).
    return current >= opens ? 1440 - current + closes : closes - current;
  }

  return Math.max(0, closes - current);
}

function isKnownFree(location: Location) {
  return (
    location.category === 'Library' ||
    location.category === 'Academic Library'
  );
}

function matchesActivity(
  location: Location,
  activity: MatcherActivityKey
): boolean {
  switch (activity) {
    case 'quiet':
      return (
        location.category.includes('Library') ||
        location.amenities.studyRooms === true
      );
    case 'remote':
      return (
        location.amenities.wifi !== false &&
        location.amenities.outlets !== false
      );
    case 'group':
      return location.amenities.studyRooms === true;
    case 'calls':
      return (
        location.amenities.studyRooms === true ||
        location.category === 'Coffee Shop'
      );
    case 'reading':
      return location.amenities.seating !== false;
    case 'relax':
      return true;
  }
}

export function formatDurationLabel(minutes: number | null) {
  if (minutes === null) return 'Until close';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

export function formatBudgetLabel(request: MatchRequest) {
  if (request.budgetMode === 'free') return 'Free';
  const min = Math.max(0, request.minBudget || 0);
  if (request.maxBudget == null) return min > 0 ? `$${min}+` : 'Any budget';
  return `$${min}–$${request.maxBudget}`;
}

export type MatchOptions = {
  includeClosed?: boolean;
};

export type NoMatchDiagnosis = {
  closedMatches: number;
  tooSoonMatches: number;
  relaxDurationCount: number;
  relaxBudgetCount: number;
  bestAmenityToRemove: { key: AmenityKey; count: number } | null;
};

/**
 * Filters locations honestly against a session request:
 * - Never invents unknown data: unknown must-haves stay visible and are
 *   returned in `unknownMustHaves`, sorted after fully-confirmed matches.
 * - Explicitly false must-haves are excluded.
 * - Closed places or places closing before the requested duration are excluded
 *   unless `options.includeClosed` is true.
 * - Libraries & academic libraries are treated as free to enter; cafes have
 *   unknown cost (may expect a purchase).
 */
export function matchLocations(
  allLocations: Location[],
  request: MatchRequest,
  now: Date = new Date(),
  options: MatchOptions = {}
): MatchResult[] {
  const results: MatchResult[] = [];
  const includeClosed = Boolean(options.includeClosed);

  for (const location of allLocations) {
    if (location.parentSlug) continue;
    if (!matchesActivity(location, request.activity)) continue;

    // Budget check.
    if (request.budgetMode === 'free') {
      if (!isKnownFree(location)) continue;
    } else if (
      request.maxBudget !== null &&
      request.maxBudget === 0 &&
      !isKnownFree(location)
    ) {
      continue;
    }

    // Must-have amenities: exclude explicit false; keep unknown (null) flagged.
    let excluded = false;
    const unknownMustHaves: AmenityKey[] = [];
    for (const key of request.mustHaves) {
      const value = location.amenities[key];
      if (value === false) {
        excluded = true;
        break;
      }
      if (value === null) {
        unknownMustHaves.push(key);
      }
    }
    if (excluded) continue;

    // Open-hours check.
    if (!includeClosed) {
      const remaining = minutesUntilClose(location, now);
      if (remaining === null) continue;
      if (
        request.durationMinutes !== null &&
        request.durationMinutes > 0 &&
        remaining < request.durationMinutes
      ) {
        continue;
      }
    }

    results.push({ location, unknownMustHaves });
  }

  // Sort fully-confirmed matches before matches with unknown (?) details.
  // When showing closed places too, sort open ones first, then soonest opening.
  results.sort((a, b) => {
    if (includeClosed) {
      const sa = openStatusForLocation(a.location, now);
      const sb = openStatusForLocation(b.location, now);
      const aOpen = sa?.open ? 1 : 0;
      const bOpen = sb?.open ? 1 : 0;
      if (aOpen !== bOpen) return bOpen - aOpen;
      if (!aOpen && !bOpen) {
        const diff =
          (sa?.opensInMinutes ?? Infinity) - (sb?.opensInMinutes ?? Infinity);
        if (diff !== 0) return diff;
      }
    }
    return a.unknownMustHaves.length - b.unknownMustHaves.length;
  });

  return results;
}

/**
 * Explains why a request produced 0 open matches, so the empty state only
 * suggests changes that actually unlock real listings.
 */
export function diagnoseNoMatches(
  allLocations: Location[],
  request: MatchRequest,
  now: Date = new Date()
): NoMatchDiagnosis {
  const ignoringHours = matchLocations(allLocations, request, now, {
    includeClosed: true,
  });

  let closedMatches = 0;
  let tooSoonMatches = 0;
  for (const { location } of ignoringHours) {
    const remaining = minutesUntilClose(location, now);
    if (remaining === null) {
      closedMatches += 1;
    } else if (
      request.durationMinutes !== null &&
      request.durationMinutes > 0 &&
      remaining < request.durationMinutes
    ) {
      tooSoonMatches += 1;
    }
  }

  const canRelaxDuration =
    request.durationMinutes === null || request.durationMinutes > 60;
  const relaxDurationCount = canRelaxDuration
    ? matchLocations(allLocations, { ...request, durationMinutes: 60 }, now)
        .length
    : 0;

  const canRelaxBudget =
    request.budgetMode === 'free' ||
    (request.maxBudget !== null && request.maxBudget < 10);
  const relaxBudgetCount = canRelaxBudget
    ? matchLocations(
        allLocations,
        {
          ...request,
          budgetMode: 'range',
          minBudget: 0,
          maxBudget: 10,
        },
        now
      ).length
    : 0;

  let bestAmenityToRemove: { key: AmenityKey; count: number } | null = null;
  for (const key of request.mustHaves) {
    const count = matchLocations(
      allLocations,
      {
        ...request,
        mustHaves: request.mustHaves.filter((item) => item !== key),
      },
      now
    ).length;
    if (count > 0 && (!bestAmenityToRemove || count > bestAmenityToRemove.count)) {
      bestAmenityToRemove = { key, count };
    }
  }

  return {
    closedMatches,
    tooSoonMatches,
    relaxDurationCount,
    relaxBudgetCount,
    bestAmenityToRemove,
  };
}
