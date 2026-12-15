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
