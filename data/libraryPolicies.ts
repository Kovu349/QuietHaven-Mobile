// Library-card and room rules per public library system, taken from each
// system's official pages (researched 2026-12-21). Keyed by city, so every
// branch of a system shows the same rules without repeating the text.
//
// Only public libraries use this - college libraries have their own rules.

export type LibraryPolicy = {
  card: string;
  rooms: string;
};

export const libraryPolicies: Record<string, LibraryPolicy> = {
  Dallas: {
    card: 'Free for Dallas residents, workers and students. $250/year for non-residents, or punch cards from $25.',
    rooms:
      'Study rooms are free for 2 hours, first-come. Branch meeting rooms $30; Central Library rentals from $100.',
  },
  Plano: {
    card: 'Free for Plano and reciprocal cities: Allen, The Colony, Frisco, Garland, McKinney, Richardson, Wylie. $50/year for everyone else.',
    rooms:
      'Study rooms are free with a card. Meeting rooms $15–75/hour, card required.',
  },
  Garland: {
    card: 'Free for Garland and service-area cities: Mesquite, Plano, Richardson, Rowlett, Sachse, Wylie. Other Texas cities $50/year.',
    rooms:
      'Cardholders can reserve meeting rooms and use study rooms. Meeting rooms are free for Garland groups.',
  },
  Richardson: {
    card: 'Free for residents. Nearby nonresidents are free when their city does not charge Richardson residents (Plano and Garland currently do not). Nonresident cards are limited to the immediate area - call 972-744-4363. TexShare cards also work.',
    rooms:
      'Dedicated study rooms exist since the Nov 2026 reopening, but no booking rules or time limits are published. No public meeting-room rentals.',
  },
  Frisco: {
    card: 'Free for Frisco plus Allen, McKinney, Plano and The Colony. Other Texas residents $75/year.',
    rooms:
      'Study and small meeting rooms for members 14+, 2 hours a day, bookable online.',
  },
  McKinney: {
    card: 'Free for Collin County residents. Out-of-county $10/year for physical items.',
    rooms:
      'Study rooms need a library account, 2 hours a day. Meeting rooms are for nonprofits and local groups.',
  },
  Denton: {
    card: 'Free for Denton residents. Nonresidents $50/year, or $25 for six months; Corinth residents $25/year.',
    rooms:
      'Meeting rooms are reservable by community groups; card rules and fees are not published. Study-room rules: ?',
  },
  Irving: {
    card: 'Free for Irving residents. Nonresidents $40/year; Irving ISD and city employees are exempt. TexShare visitors can check out 5 items.',
    rooms:
      'Study rooms are free with a card, first-come, 2 hours. Meeting rooms $25 (residents) or $75 for up to 4 hours.',
  },
  Arlington: {
    card: 'Free with photo ID and proof of Arlington residency. Reciprocal with Mansfield and Kennedale; AISD and UTA students and staff are free. Nonresident $120/year.',
    rooms:
      'Study rooms are free with a card. Meeting rooms need a card and cost $10-120 depending on the room and user.',
  },
  Rowlett: {
    card: 'Free for any Texas resident with photo ID and proof of residency; replacement card $1.',
    rooms:
      'No public meeting or study room policy is published - call 972-412-6161.',
  },
};

// College libraries: keyed by the main library's slug (a grouped branch uses
// its parent's slug). Their rules are about visitor access, not a city card.
export const academicPolicies: Record<string, LibraryPolicy> = {
  'dallas-college-richland-library': {
    card: 'Open to the public except El Centro. Borrowing needs a TexShare card (2 items). Guest Wi-Fi: ? - official pages conflict.',
    rooms:
      'Study rooms are first-come with a student ID, 2-hour limit. Visitor use: ?',
  },
  'collin-college-plano-library': {
    card: 'Open to the public. Collin County residents 16+ can get a free card (5 items). No guest Wi-Fi or computers.',
    rooms: 'Study rooms and computers are for students only; no reservations.',
  },
  'smu-fondren-library': {
    card: 'Guests welcome during public hours. Borrowing via TexShare, clergy or Friends membership ($30-35/year).',
    rooms: 'Study rooms are for SMU students, faculty and staff only.',
  },
  'ut-dallas-library': {
    card: 'Open to the community. Borrowing with a TexShare card and Texas ID (5 items, 21 days).',
    rooms: 'Study rooms are for enrolled students; a Comet Card is required.',
  },
  'tcc-trinity-river-library': {
    card: 'Visitors welcome. Tarrant County residents 18+ can get a courtesy card (3 items); others need TexShare.',
    rooms: 'Students reserve study rooms with a TCC ID. Visitor use: ?',
  },
};
