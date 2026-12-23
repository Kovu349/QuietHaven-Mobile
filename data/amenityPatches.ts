import type { Location } from './types';

// Amenity values that did not come from a full verification pass: either an
// official page that states them, or at least two independent community
// listings (Google/Apple/Waze, LibraryThing, press). Kept apart from the
// curated records so the source of each value stays clear.
export const amenityPatches: Record<
  string,
  Partial<Location['amenities']>
> = {
  // Official pages.
  'dallas-polk-wisdom-library': { wifi: true, outlets: true },
  'arlington-central-library': { wifi: true, seating: true, studyRooms: true },
  'denton-emily-fowler-library': { wifi: true, outlets: true, computers: true },
  'denton-south-branch-library': { wifi: true, outlets: true, computers: true },
  'south-irving-library': { wifi: true, computers: true },

  // Community listings that at least two independent sources agree on.
  'dallas-audelia-road-library': { wifi: true },
  'dallas-preston-royal-library': { wifi: true, parking: true },
  'dallas-renner-frankford-library': { wifi: true },
  'dallas-vickery-park-library': { wifi: true, parking: true },
  'dallas-forest-green-library': { wifi: true },
  'dallas-hampton-illinois-library': { wifi: true },
  'dallas-lochwood-library': { wifi: true },
  'dallas-mountain-creek-library': { wifi: true },
  'dallas-prairie-creek-library': { wifi: true },

  // Phone-confirmed (Dec 2026): outlets for students at Dallas College.
  'dallas-college-richland-library': { outlets: true },
  'dallas-college-brookhaven-library': { outlets: true },
  'dallas-college-cedar-valley-library': { outlets: true },
  'dallas-college-eastfield-library': { outlets: true },
  'dallas-college-el-centro-library': { outlets: true },
  'dallas-college-mountain-view-library': { outlets: true },
  'dallas-college-north-lake-library': { outlets: true },
};
