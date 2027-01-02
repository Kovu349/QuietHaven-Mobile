import type { Location, WeeklyHours } from '../data/types';

/** Local calendar date as YYYY-MM-DD. */
export function localIsoDate(now: Date = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Returns any active date-bounded schedule override, falling back to regular hours. */
export function activeHours(location: Location, now: Date = new Date()): WeeklyHours {
  const schedules = location.temporarySchedules;
  if (!schedules?.length) return location.hours;

  const today = localIsoDate(now);
  const match = schedules.find(
    (entry) => entry.from <= today && today <= entry.until
  );
  return match ? match.hours : location.hours;
}

function isClosedWeek(hours: WeeklyHours) {
  return !!hours && Object.values(hours).every((value) => value === 'Closed');
}

/**
 * Weekly grid to show on the detail screen. Normally the active schedule.
 * During a full-week closure flagged showUpcomingInGrid, it is the schedule
 * in effect once the closure ends (for example wintermester hours, then the
 * regular hours), so the grid is not seven Closed rows. `reopens` is the
 * first date those hours apply, or null when the grid is the active schedule.
 */
export function gridHours(
  location: Location,
  now: Date = new Date(),
): { hours: WeeklyHours; reopens: string | null } {
  let date = now;
  let reopens: string | null = null;

  // A few hops cover back-to-back closures; it cannot loop forever.
  for (let hop = 0; hop < 5; hop++) {
    const today = localIsoDate(date);
    const match = location.temporarySchedules?.find(
      (entry) => entry.from <= today && today <= entry.until,
    );
    if (!match) return { hours: location.hours, reopens };
    if (!match.showUpcomingInGrid || !isClosedWeek(match.hours)) {
      return { hours: match.hours, reopens };
    }

    const [year, month, day] = match.until.split('-').map(Number);
    date = new Date(year, month - 1, day + 1);
    reopens = localIsoDate(date);
  }

  return { hours: activeHours(location, now), reopens: null };
}

const monthNames = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** Turns an ISO date such as 2026-12-14 into "Dec 14, 2026". */
export function formatCheckedDate(iso: string | null) {
  if (!iso) return 'never';

  const [year, month, day] = iso.split('-').map(Number);
  return `${monthNames[month - 1]} ${day}, ${year}`;
}

/** Turns an ISO timestamp into "12 min ago", "2 hr ago", ... */
export function formatRelativeTime(iso: string) {
  const minutes = Math.max(
    0,
    Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  );

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  return `${Math.round(hours / 24)} d ago`;
}

/**
 * Pulls the city out of a one-line address:
 * "625 Austin St, Garland, TX 75040" -> "Garland"
 * Temporary until addresses are stored as structured fields.
 */
export function cityFromAddress(address: string) {
  const parts = address.split(',').map((part) => part.trim());

  if (parts.length < 2) return '';

  return parts[parts.length - 2].replace(/\s+TX$/, '');
}

export type Coordinates = { latitude: number; longitude: number };

/** Great-circle distance between two points, in miles. */
export function distanceInMiles(from: Coordinates, to: Coordinates) {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const dLat = toRadians(to.latitude - from.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * 3958.8 * Math.asin(Math.sqrt(Math.min(1, a)));
}

/** 1.234 -> "1.2 mi", with a floor for very close places. */
export function formatDistance(miles: number) {
  return miles < 0.1 ? '< 0.1 mi' : `${miles.toFixed(1)} mi`;
}

const dayKeys = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

export type OpenStatus = {
  open: boolean;
  label: string;
  /** Minutes until it opens, when closed and the next opening is known. */
  opensInMinutes?: number;
};

const timePattern =
  /^(\d{1,2}):(\d{2}) (AM|PM)–(\d{1,2}):(\d{2}) (AM|PM)$/;

type DayHours = { opens: number; closes: number } | 'closed' | '24h' | null;

function parseDay(value: string | null | undefined): DayHours {
  if (!value) return null;
  if (value === 'Closed') return 'closed';
  if (value === '24 hours') return '24h';

  const match = value.match(timePattern);
  if (!match) return null;

  const toMinutes = (hour: string, minute: string, suffix: string) =>
    ((Number(hour) % 12) + (suffix === 'PM' ? 12 : 0)) * 60 + Number(minute);

  return {
    opens: toMinutes(match[1], match[2], match[3]),
    closes: toMinutes(match[4], match[5], match[6]),
  };
}

/** 780 -> "1 PM", 810 -> "1:30 PM" */
function minutesLabel(minutes: number) {
  const hour24 = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour = hour24 % 12 === 0 ? 12 : hour24 % 12;

  return minute === 0
    ? `${hour} ${suffix}`
    : `${hour}:${String(minute).padStart(2, '0')} ${suffix}`;
}

/**
 * Works out whether a place is open right now from its weekly hours, and
 * when it opens next if it is closed. Returns null when hours are unknown.
 */
export function openStatus(
  hours: WeeklyHours,
  now: Date = new Date()
): OpenStatus | null {
  if (!hours) return null;

  const current = now.getHours() * 60 + now.getMinutes();
  const today = parseDay(hours[dayKeys[now.getDay()]]);

  // Today's hours are unconfirmed (null): do not claim open or closed, and
  // do not skip ahead to another day's opening time.
  if (today === null) return null;

  if (today === '24h') return { open: true, label: 'Open 24 hours' };

  if (today && today !== 'closed') {
    // Some places close after midnight (e.g. 1 PM-2 AM), so the close time
    // can be smaller than the open time.
    const overnight = today.closes <= today.opens;
    const isOpen = overnight
      ? current >= today.opens || current < today.closes
      : current >= today.opens && current < today.closes;

    if (isOpen) {
      return {
        open: true,
        label: `Open now · until ${minutesLabel(today.closes)}`,
      };
    }

    if (current < today.opens) {
      return {
        open: false,
        label: `Closed · opens ${minutesLabel(today.opens)}`,
        opensInMinutes: today.opens - current,
      };
    }
  }

  // Closed for the rest of today: find the next day that opens.
  for (let step = 1; step <= 7; step++) {
    const day = parseDay(hours[dayKeys[(now.getDay() + step) % 7]]);
    if (!day || day === 'closed') continue;

    const opens = day === '24h' ? 0 : day.opens;
    const nextDay = dayKeys[(now.getDay() + step) % 7];
    const when =
      step === 1
        ? 'tomorrow'
        : nextDay.charAt(0).toUpperCase() + nextDay.slice(1);

    return {
      open: false,
      label: `Opens ${when} at ${minutesLabel(opens)}`,
      opensInMinutes: step * 1440 + opens - current,
    };
  }

  return { open: false, label: 'Closed' };
}

/**
 * Open status for a whole location, walking day by day through any
 * temporary schedule overrides. Unlike openStatus(hours), the
 * "opens next" search crosses override boundaries, so a place closed
 * Dec 24-25 correctly says it opens Dec 26 - not next week.
 */
export function openStatusForLocation(
  location: Location,
  now: Date = new Date(),
): OpenStatus | null {
  const todayStatus = openStatus(activeHours(location, now), now);
  if (!todayStatus || todayStatus.open) return todayStatus;
  // Opens later today: that label is already correct.
  if (todayStatus.label.startsWith('Closed · opens')) return todayStatus;

  for (let offset = 1; offset <= 31; offset++) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset,
    );
    const hours = activeHours(location, date);
    if (!hours) continue;
    const day = parseDay(hours[dayKeys[date.getDay()]]);
    // An unconfirmed day inside a temporary schedule (hours not published
    // yet): do not skip past it and claim a later opening.
    if (day === null && hours !== location.hours) return { open: false, label: 'Closed' };
    if (!day || day === 'closed') continue;

    const opens = day === '24h' ? 0 : day.opens;
    const opening = new Date(date);
    opening.setHours(Math.floor(opens / 60), opens % 60, 0, 0);
    const weekday = dayKeys[date.getDay()];
    const when =
      offset === 1
        ? 'tomorrow'
        : weekday.charAt(0).toUpperCase() + weekday.slice(1);
    return {
      open: false,
      label: `Opens ${when} at ${minutesLabel(opens)}`,
      opensInMinutes: Math.round((opening.getTime() - now.getTime()) / 60000),
    };
  }

  return { open: false, label: 'Closed' };
}
