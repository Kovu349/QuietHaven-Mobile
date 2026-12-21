import type { WeeklyHours } from '../data/types';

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

export type OpenStatus = { open: boolean; label: string };

/**
 * Works out whether a place is open right now from its weekly hours.
 * Returns null when today's hours are unknown.
 */
export function openStatus(
  hours: WeeklyHours,
  now: Date = new Date()
): OpenStatus | null {
  if (!hours) return null;

  const value = hours[dayKeys[now.getDay()]];
  if (!value) return null;
  if (value === 'Closed') return { open: false, label: 'Closed today' };
  if (value === '24 hours') return { open: true, label: 'Open 24 hours' };

  const match = value.match(
    /^(\d{1,2}):(\d{2}) (AM|PM)–(\d{1,2}):(\d{2}) (AM|PM)$/
  );
  if (!match) return null;

  const [, openHour, openMin, openSuffix, closeHour, closeMin, closeSuffix] =
    match;

  const toMinutes = (hour: string, minute: string, suffix: string) =>
    ((Number(hour) % 12) + (suffix === 'PM' ? 12 : 0)) * 60 + Number(minute);
  const short = (hour: string, minute: string, suffix: string) =>
    minute === '00'
      ? `${Number(hour)} ${suffix}`
      : `${Number(hour)}:${minute} ${suffix}`;

  const opens = toMinutes(openHour, openMin, openSuffix);
  const closes = toMinutes(closeHour, closeMin, closeSuffix);
  const current = now.getHours() * 60 + now.getMinutes();

  // Some places close after midnight (e.g. 1 PM-2 AM), so the close time can
  // be smaller than the open time.
  const overnight = closes <= opens;
  const isOpen = overnight
    ? current >= opens || current < closes
    : current >= opens && current < closes;

  if (isOpen) {
    return {
      open: true,
      label: `Open now · until ${short(closeHour, closeMin, closeSuffix)}`,
    };
  }

  const opensLater = overnight
    ? current >= closes && current < opens
    : current < opens;

  if (opensLater) {
    return {
      open: false,
      label: `Closed · opens ${short(openHour, openMin, openSuffix)}`,
    };
  }

  return { open: false, label: 'Closed' };
}
