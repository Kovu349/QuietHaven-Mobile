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
    card: 'Free for Richardson, Garland and Plano residents; other Collin, Dallas, Rockwall, Denton and Kaufman county residents may be eligible. Non-resident fees: ?',
    rooms:
      'Meeting rooms are only for library or City of Richardson programs.',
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
};
