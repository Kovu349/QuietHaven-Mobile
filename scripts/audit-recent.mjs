// Lists every location added in the recent batches and which amenities are
// still unknown (null) - those are what a phone call should confirm.
import { locations } from '../data/locations.ts';

const recent = locations.filter((location) => Number(location.id) >= 71);

for (const location of recent) {
  const unknown = Object.entries(location.amenities)
    .filter(([, value]) => value === null)
    .map(([key]) => key);

  console.log(
    `${location.id.padStart(2, ' ')}  ${location.name}  ->  ${
      unknown.length === 0 ? 'all known' : unknown.join(', ')
    }`
  );
}

console.log(`\n${recent.length} recent locations`);
