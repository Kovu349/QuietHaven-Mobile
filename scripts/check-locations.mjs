// Simple data checks for the location list.
// Run with: node scripts/check-locations.mjs
// Node can import the TypeScript file directly because it only strips types.

import { locations } from '../data/locations.ts';
import { coordinates } from '../data/coordinates.ts';

const problems = [];
const ids = new Set();
const slugs = new Set();

for (const location of locations) {
  if (ids.has(location.id)) problems.push(`duplicate id: ${location.id}`);
  if (slugs.has(location.slug)) {
    problems.push(`duplicate slug: ${location.slug}`);
  }
  ids.add(location.id);
  slugs.add(location.slug);
}

// Coordinates are a separate generated file, so check it stays in step
// with the locations: every location has one, and no entry is left over.
const coordinateSlugs = new Set(Object.keys(coordinates));

// Locations whose address could not be verified on a map yet. They keep
// latitude/longitude null (no Near me distance) until a point is confirmed.
const coordinatesPending = new Set(['arwa-coffee-mckinney']);

for (const location of locations) {
  if (coordinatesPending.has(location.slug)) continue;
  if (!coordinateSlugs.has(location.slug)) {
    problems.push(`${location.slug}: has no coordinates entry`);
  }
}

for (const slug of coordinateSlugs) {
  if (!slugs.has(slug)) {
    problems.push(`coordinates: "${slug}" does not match any location`);
  }
}

const hoursPattern = /^(Closed|24 hours|\d{1,2}:\d{2} [AP]M–\d{1,2}:\d{2} [AP]M)$/;

for (const location of locations) {
  if (location.parentSlug && !slugs.has(location.parentSlug)) {
    problems.push(
      `${location.slug}: parentSlug "${location.parentSlug}" does not exist`
    );
  }
  if (location.parentSlug === location.slug) {
    problems.push(`${location.slug}: is its own parent`);
  }

  if (location.hours) {
    for (const [day, value] of Object.entries(location.hours)) {
      if (value !== null && !hoursPattern.test(value)) {
        problems.push(
          `${location.slug}: ${day} has an unexpected hours value "${value}"`
        );
      }
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}

console.log(`Checked ${locations.length} locations - all good.`);
