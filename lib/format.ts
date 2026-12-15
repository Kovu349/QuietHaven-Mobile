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
