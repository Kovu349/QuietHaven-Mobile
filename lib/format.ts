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
