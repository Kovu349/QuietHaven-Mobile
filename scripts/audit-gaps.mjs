// Quick summary of what is still unknown across the directory.
import { locations } from '../data/locations.ts';
import { academicPolicies, libraryPolicies } from '../data/libraryPolicies.ts';

const fields = [
  'wifi',
  'outlets',
  'restrooms',
  'seating',
  'studyRooms',
  'parking',
  'computers',
];

for (const field of fields) {
  const yes = locations.filter((l) => l.amenities[field] === true).length;
  const no = locations.filter((l) => l.amenities[field] === false).length;
  const unknown = locations.filter((l) => l.amenities[field] === null).length;
  console.log(`${field}: ${yes} yes, ${no} no, ${unknown} unknown`);
}

console.log('\nOutlets unknown at:');
for (const location of locations.filter((l) => l.amenities.outlets === null)) {
  console.log(`  - ${location.name}`);
}

console.log('\nPolicy gaps:');
for (const [city, policy] of Object.entries(libraryPolicies)) {
  const gaps = ['card', 'rooms', 'food'].filter((key) => !policy[key]);
  if (gaps.length) console.log(`  ${city}: ${gaps.join(', ')}`);
}
for (const [slug, policy] of Object.entries(academicPolicies)) {
  const gaps = ['card', 'rooms', 'access', 'food'].filter((key) => !policy[key]);
  if (gaps.length) console.log(`  ${slug}: ${gaps.join(', ')}`);
}
