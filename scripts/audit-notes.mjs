// Prints every location that has a note, with its amenity values, so the
// notes can be checked against what the UI actually shows.
import { locations } from '../data/locations.ts';

const amenityState = (value) =>
  value === true ? 'yes' : value === false ? 'no' : '?';

for (const location of locations) {
  if (!location.notes && !location.hoursNote) continue;

  const amenities = Object.entries(location.amenities)
    .map(([key, value]) => `${key}=${amenityState(value)}`)
    .join(' ');

  console.log(`\n${location.slug}  (checked ${location.lastVerified ?? 'never'})`);
  console.log(`  ${amenities}`);
  if (location.notes) console.log(`  NOTE: ${location.notes}`);
  if (location.hoursNote) console.log(`  HOURS: ${location.hoursNote}`);
}
