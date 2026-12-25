// Discovery only: find candidate libraries and cafes in DFW from
// OpenStreetMap and compare them with what QuietHaven already has.
//
// This script NEVER adds locations to the app and never trusts hours
// or amenities from the map data. It writes a review list to
// docs/discovery/candidates.json. A human then checks each promising
// candidate against its official website before anyone adds a record.
//
// Why OpenStreetMap and not Google Maps? Google's terms forbid
// scraping/storing their places data for a competing database.
// OpenStreetMap is openly licensed (attribution required, see below)
// and free to query. Run it like:
//
//   node --no-warnings scripts/discover-locations.mjs
//
// Optional flags:
//   --amenities=library,cafe   (default: library,cafe)
//   --bbox=south,west,north,east
import { mkdirSync, writeFileSync } from 'node:fs';
import { locations } from '../data/locations.ts';

// Dallas-Fort Worth bounding box: south, west, north, east.
const DEFAULT_BBOX = [32.45, -97.55, 33.35, -96.35];

function argValue(name, fallback) {
  const found = process.argv.find((a) => a.startsWith(`--${name}=`));
  return found ? found.split('=')[1] : fallback;
}

const bbox = argValue('bbox', DEFAULT_BBOX.join(','))
  .split(',')
  .map(Number);
const amenities = argValue('amenities', 'library,cafe')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

if (bbox.length !== 4 || bbox.some(Number.isNaN)) {
  console.error('Bad --bbox=south,west,north,east value.');
  process.exit(1);
}

// One combined Overpass query for all requested amenity types.
const filters = amenities
  .map(
    (a) =>
      `node["amenity"="${a}"](${bbox.join(',')});\n  way["amenity"="${a}"](${bbox.join(',')});`,
  )
  .join('\n  ');
const query = `[out:json][timeout:180];\n(\n  ${filters}\n);\nout center tags;`;

console.log(`Querying OpenStreetMap for: ${amenities.join(', ')}`);
console.log(`Bounding box: ${bbox.join(', ')}`);

const response = await fetch('https://overpass-api.de/api/interpreter', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'User-Agent': 'QuietHavenDiscovery/1.0 (quiethaven.app@gmail.com)',
  },
  body: `data=${encodeURIComponent(query)}`,
});

if (!response.ok) {
  console.error(`Overpass request failed: HTTP ${response.status}`);
  process.exit(1);
}

const data = await response.json();
console.log(`OpenStreetMap returned ${data.elements.length} places.`);

// --- Turn raw elements into simple candidates ---------------------------
function elementLatLon(el) {
  if (typeof el.lat === 'number') return { lat: el.lat, lon: el.lon };
  if (el.center) return { lat: el.center.lat, lon: el.center.lon };
  return null;
}

function streetAddress(tags) {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:city'],
    tags['addr:postcode'],
  ].filter(Boolean);
  return parts.length ? parts.join(' ') : null;
}

const candidates = [];
for (const el of data.elements) {
  const tags = el.tags ?? {};
  const coords = elementLatLon(el);
  if (!tags.name || !coords) continue;
  candidates.push({
    name: tags.name,
    amenity: tags.amenity,
    address: streetAddress(tags),
    city: tags['addr:city'] ?? null,
    latitude: coords.lat,
    longitude: coords.lon,
    website: tags.website ?? tags['contact:website'] ?? null,
    phone: tags.phone ?? tags['contact:phone'] ?? null,
    // Lead only from map data. Never publish hours from this field
    // without checking the venue's official website.
    openingHoursLead: tags.opening_hours ?? null,
    osmId: `${el.type}/${el.id}`,
  });
}

// --- Compare against what QuietHaven already has ------------------------
function normalizeName(name) {
  return name
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// Rough straight-line distance in miles (same idea as lib/format.ts).
function distanceMiles(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(a.lat - b.lat);
  const dLon = toRad(a.lon - b.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
}

const existing = locations
  .filter((l) => l.latitude !== null && l.longitude !== null)
  .map((l) => ({
    slug: l.slug,
    name: l.name,
    normalized: normalizeName(l.name),
    lat: l.latitude,
    lon: l.longitude,
  }));

const alreadyHave = [];
const newCandidates = [];

for (const c of candidates) {
  const normalized = normalizeName(c.name);
  const match = existing.find(
    (e) =>
      e.normalized === normalized ||
      distanceMiles(e, { lat: c.latitude, lon: c.longitude }) < 0.1,
  );
  if (match) {
    alreadyHave.push({ osmName: c.name, address: c.address, slug: match.slug });
  } else {
    newCandidates.push(c);
  }
}

newCandidates.sort((a, b) =>
  `${a.city ?? ''} ${a.name}`.localeCompare(`${b.city ?? ''} ${b.name}`),
);

// --- Write the review list ----------------------------------------------
mkdirSync('docs/discovery', { recursive: true });
const output = {
  generatedAt: new Date().toISOString(),
  source: 'OpenStreetMap via Overpass API (ODbL licence - attribution required)',
  bbox,
  amenities,
  totalFromOSM: candidates.length,
  alreadyInApp: alreadyHave.length,
  newCandidates: newCandidates.length,
  candidates: newCandidates,
};
writeFileSync(
  'docs/discovery/candidates.json',
  JSON.stringify(output, null, 2) + '\n',
);

const byCity = {};
for (const c of newCandidates) {
  const key = c.city ?? '(no city tag)';
  byCity[key] = (byCity[key] ?? 0) + 1;
}

console.log(`\nAlready in QuietHaven: ${alreadyHave.length}`);
console.log(`New candidates:        ${newCandidates.length}`);
console.log('\nNew candidates by city (top 15):');
Object.entries(byCity)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 15)
  .forEach(([city, count]) => console.log(`  ${city}: ${count}`));
console.log('\nReview list written to docs/discovery/candidates.json');
console.log('Next step: verify official hours/access on the venue website');
console.log('before adding any of these as real QuietHaven listings.');
