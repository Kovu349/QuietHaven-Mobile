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
  'arlington-central-library': {
    wifi: true,
    outlets: true,
    restrooms: true,
    seating: true,
    studyRooms: true,
    computers: true,
  },
  'denton-emily-fowler-library': { wifi: true, outlets: true, computers: true },
  'denton-south-branch-library': { wifi: true, outlets: true, computers: true },
  'south-irving-library': {
    wifi: true,
    outlets: true,
    seating: true,
    studyRooms: true,
    computers: true,
  },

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

  // Researched Dec 2026 (official pages / venue listings).
  'carrollton-hebron-josey-library': {
    wifi: true,
    outlets: true,
    studyRooms: true,
  },
  'carrollton-josey-ranch-library': {
    wifi: true,
    outlets: true,
    studyRooms: true,
  },
  'frisco-public-library': { outlets: true },
  'grand-prairie-main-library': {
    outlets: true,
    studyRooms: true,
    parking: true,
  },
  'lake-worth-public-library': { outlets: true },
  'azle-memorial-library': { studyRooms: true },
  'duncanville-public-library': { studyRooms: true },

  // Coffee shops: free Wi-Fi across these chains; outlets confirmed at
  // White Rock and Cafe Brazil. La La Land outlets stay unknown (scarce).
  'white-rock-coffee-lakewood': { wifi: true, outlets: true },
  'white-rock-coffee-lake-highlands': { wifi: true, outlets: true },
  'white-rock-coffee-preston-hollow': { wifi: true, outlets: true },
  'white-rock-coffee-university-park': { wifi: true, outlets: true },
  'cafe-brazil-richardson': { wifi: true, outlets: true },
  'cafe-brazil-university-park': { wifi: true, outlets: true },
  'lalaland-oak-lawn': { wifi: true },
  'lalaland-richardson': { wifi: true },
  'lalaland-plano': { wifi: true },
  'lalaland-frisco': { wifi: true },
  'lalaland-addison': { wifi: true },
  'lalaland-lovers-lane': { wifi: true },
};
