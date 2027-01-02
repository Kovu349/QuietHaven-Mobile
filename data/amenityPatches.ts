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
  'denton-emily-fowler-library': {
    wifi: true,
    outlets: true,
    parking: true, // cityofdenton.com documents library parking lots (including parking-lot Wi-Fi)
    computers: true,
  },
  'denton-south-branch-library': {
    wifi: true,
    outlets: true,
    parking: true, // cityofdenton.com documents library parking lots (including parking-lot Wi-Fi)
    computers: true,
  },
  'denton-north-branch-library': {
    parking: true, // cityofdenton.com documents library parking lots (including parking-lot Wi-Fi)
  },
  'south-irving-library': {
    wifi: true,
    outlets: true,
    seating: true,
    studyRooms: true,
    computers: true,
  },

  // Community listings that at least two independent sources agree on.
  // Dallas branches (researched Dec 2026): study rooms are named on the
  // official branch pages; computers come from the official system-wide
  // FAQ ("public computer at any Dallas Public Library location").
  // Single-listing or conflicted items (most parking/seating/restrooms,
  // and outlets almost everywhere) stay unknown.
  'dallas-central-library': { wifi: true },
  'dallas-audelia-road-library': { wifi: true, parking: true },
  'dallas-lakewood-library': {
    wifi: true,
    restrooms: true, // 2024 bond ADA restroom renovation (advocatemag.com / District 14 office, target Apr 2026)
    computers: true,
  },
  'dallas-preston-royal-library': {
    wifi: true,
    parking: true,
    computers: true,
  },
  'dallas-renner-frankford-library': {
    wifi: true,
    studyRooms: true,
    computers: true,
  },
  'dallas-timberglen-library': {
    wifi: true,
    studyRooms: true,
    computers: true,
  },
  'dallas-vickery-park-library': {
    wifi: true,
    parking: true,
    studyRooms: true,
    computers: true,
  },
  // Forest Green outlets are confirmed in the private/study rooms only
  // (two 2026 reviewers), not proven at general tables.
  'dallas-forest-green-library': {
    wifi: true,
    outlets: true,
    studyRooms: true,
  },
  'dallas-hampton-illinois-library': {
    wifi: true,
    studyRooms: true,
    computers: true,
  },
  // Kleberg-Rylie is at the interim Recreation Center site (1515 Edd Rd);
  // these values are for that interim location.
  'dallas-kleberg-rylie-library': {
    computers: true,
    seating: true,
    studyRooms: true,
    parking: true,
  },
  'dallas-lochwood-library': {
    wifi: true,
    studyRooms: true,
    parking: true,
    computers: true,
  },
  'dallas-mountain-creek-library': {
    wifi: true,
    restrooms: true,
    studyRooms: true,
    computers: true,
  },
  'dallas-prairie-creek-library': {
    wifi: true,
    studyRooms: true,
    computers: true,
  },

  // Phone-confirmed (Dec 2026): outlets for students at Dallas College.
  // Restrooms (Dec 2026): official dallascollege.edu campus maps,
  // family/lactation listings, and SB 8 multi-occupant restroom notice
  // cover all seven main campuses (campus buildings serving each library).
  'dallas-college-richland-library': { outlets: true },
  'dallas-college-brookhaven-library': { outlets: true, restrooms: true },
  'dallas-college-cedar-valley-library': { outlets: true, restrooms: true },
  'dallas-college-eastfield-library': { outlets: true, restrooms: true },
  'dallas-college-el-centro-library': { outlets: true, restrooms: true },
  'dallas-college-mountain-view-library': { outlets: true, restrooms: true },
  'dallas-college-north-lake-library': { outlets: true, restrooms: true },
  // Parking (Dec 2026): official utdallas.edu documents visitor + green permit parking.
  'ut-dallas-callier-library': { parking: true },
  // Parking (Dec 2026): official tccd.edu documents Trinity River campus parking (permit required).
  'tcc-trinity-river-library': { parking: true },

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
  'frisco-public-library': {
    outlets: true,
    restrooms: true, // Confirmed across atly.com and wanderlog.com visitor reviews (Dec 2026)
  },
  'rowlett-public-library': {
    parking: true, // Official rowletttx.gov downtown parking map + eventeny.com (Dec 2026); free street parking on Martin Dr and Main St owner-confirmed 1 Jan 2027 (the 3901 Main St lot is towed)
  },
  'mckinney-hall-library': {
    parking: true, // Official mckinneytexas.org north-side lot + downtownmckinney.com (Dec 2026)
  },
  'mckinney-gay-library': {
    parking: true, // Official mckinneytexas.org dedicated on-site lot (Dec 2026)
  },
  'grand-prairie-main-library': {
    outlets: true,
    studyRooms: true,
    parking: true,
  },
  'lake-worth-public-library': { outlets: true },
  // Restrooms/parking: confirmed firsthand by a local user who has
  // parked there and used the restrooms (Reddit, Dec 2026). Not
  // published on the city's pages.
  'azle-memorial-library': {
    restrooms: true,
    studyRooms: true,
    parking: true,
  },
  // Hurst and Euless: confirmed firsthand by Reddit user deb_83
  // (Dec 2026). Hurst has plenty of outlets, 2 restrooms (2 regular
  // stalls + 1 accessible stall), and seating. Euless has restrooms
  // (stalls not inspected) and plenty of parking.
  'hurst-public-library': {
    outlets: true,
    restrooms: true,
    seating: true,
  },
  'euless-public-library': {
    restrooms: true,
    parking: true,
  },
  // Restrooms: official Library Policies (adopted Dec 2025, current)
  // section 20.2 bars cameras in areas with a reasonable expectation of
  // privacy "such as restrooms", and Apple Maps lists Restrooms.
  'duncanville-public-library': { restrooms: true, studyRooms: true },

  // Plano branches: outlets at study carrels/tables. Harrington outlets at
  // tables and carrels were also owner-confirmed on 1 Jan 2027. Harrington and Parr
  // are High confidence (press + the library's own carrel video filmed at
  // Parr); Davis and Schimelpfenig rest on the library's own statement
  // that all five locations have powered carrels (Medium). Haggard's
  // outlets were phone-confirmed separately in the curated record.
  'plano-davis-library': { outlets: true },
  'plano-harrington-library': { outlets: true },
  'plano-parr-library': { outlets: true },
  'plano-schimelpfenig-library': { outlets: true },

  // Coffee shops: free Wi-Fi across these chains; outlets confirmed at
  // White Rock Lakewood/Lake Highlands and Cafe Brazil (unconfirmed, shown
  // as "?", at White Rock Preston Hollow and University Park).
  // Study rooms & computers audit (Dec 2026): BYO-device cafés do not
  // provide public computers (computers: false). Only 1418 Coffee
  // ("1420" rentable room, 1418coffee.com), Mudleaf Coffee ("The
  // Mudroom", mudleafcoffee.com), and Rootbound Kava ("The Work Room",
  // panthercityclubhouse.com/what-is-pcch) offer dedicated study/meeting
  // rooms; the other listed cafés are open seating (studyRooms: false).
  '1418-coffee': { studyRooms: true, computers: false },
  'mudleaf-coffee': { studyRooms: true, computers: false },
  'rosalind-coffee': { studyRooms: false, computers: false },
  'slow-and-steady-coffee': { studyRooms: false, computers: false },
  'well-grounded-coffee': { studyRooms: false, computers: false },
  'sayfani-coffee-coppell': { studyRooms: false, computers: false },
  'miao-carrollton': { studyRooms: false, computers: false },
  'haraz-coffee-plano': { studyRooms: false, computers: false },
  'haraz-coffee-irving': { studyRooms: false, computers: false },
  'haraz-coffee-lewisville': { studyRooms: false, computers: false },
  'haraz-coffee-arlington': { studyRooms: false, computers: false },
  'haraz-coffee-prosper': { studyRooms: false, computers: false },
  'arwa-coffee-richardson': { studyRooms: false, computers: false },
  'arwa-coffee-addison': { computers: false },
  'arwa-coffee-arlington': { studyRooms: false, computers: false },
  'arwa-coffee-murphy': { studyRooms: false, computers: false },
  'arwa-coffee-irving': { computers: false },
  'arwa-coffee-frisco': { computers: false },
  'arwa-coffee-mckinney': { studyRooms: false, computers: false },
  'white-rock-coffee-lakewood': {
    wifi: true,
    outlets: true,
    studyRooms: false,
    computers: false,
  },
  'white-rock-coffee-lake-highlands': {
    wifi: true,
    outlets: true,
    studyRooms: false,
    computers: false,
  },
  'white-rock-coffee-preston-hollow': {
    wifi: true,
    outlets: null, // unconfirmed at tables; shown as "?"
    studyRooms: false,
    computers: false,
  },
  'white-rock-coffee-university-park': {
    wifi: true,
    outlets: null, // unconfirmed at tables; shown as "?"
    studyRooms: false,
    computers: false,
  },
  'cafe-brazil-richardson': {
    wifi: true,
    outlets: true,
    studyRooms: false,
    computers: false,
  },
  'cafe-brazil-university-park': {
    wifi: true,
    outlets: true,
    studyRooms: false,
    computers: false,
  },
};
