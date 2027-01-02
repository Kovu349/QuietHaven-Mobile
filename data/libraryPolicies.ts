// Library-card and room rules per public library system, taken from each
// system's official pages (researched 2026-12-21). Keyed by city, so every
// branch of a system shows the same rules without repeating the text.
//
// Only public libraries use this - college libraries have their own rules.

export type LibraryPolicy = {
  card?: string;
  rooms?: string;
  /** Visitor/entry details, mostly for college libraries. */
  access?: string;
  /** Food and drink rules. */
  food?: string;
};

export const libraryPolicies: Record<string, LibraryPolicy> = {
  Dallas: {
    card: 'Free for Dallas residents, workers and students. $250/year for non-residents, or punch cards from $25.',
    rooms:
      'Study rooms are free for 2 hours, first-come. Branch meeting rooms $30; Central Library rentals from $100.',
    food: 'Covered drinks and non-messy snacks are fine; messy food only in the designated area. No food or drink at computer areas.',
  },
  Plano: {
    card: 'Free for Plano and reciprocal cities: Allen, The Colony, Frisco, Garland, McKinney, Richardson, Wylie. $50/year for everyone else.',
    rooms:
      'Study rooms are free with a card. Meeting rooms $15–75/hour, card required.',
    food: 'Snacks and covered drinks allowed; no meals.',
  },
  Garland: {
    card: 'Free for Garland and service-area cities: Mesquite, Plano, Richardson, Rowlett, Sachse, Wylie. Other Texas cities $50/year.',
    rooms:
      'Cardholders can reserve meeting rooms and use study rooms. Meeting rooms are free for Garland groups.',
    food: 'No food except in designated areas. Drinks must be spill-proof and re-closable - no pop-top cans or fast-food cups.',
  },
  Richardson: {
    card: 'Free for residents. Nearby nonresidents pay what their own city charges Richardson residents (free for Plano, $50/year for Garland since Oct 2026); RISD children qualify. TexShare cards also work.',
    rooms:
      'Study rooms are first-come, first-served; no booking rules are published. No public meeting-room rentals.',
    food: 'Drinks with lids allowed; food only in designated areas.',
  },
  Frisco: {
    card: 'Free for Frisco plus Allen, McKinney, Plano and The Colony. Other Texas residents $75/year.',
    rooms:
      'Study and small meeting rooms for members 14+, 2 hours a day, bookable online.',
    food: 'Light snacks and non-alcoholic drinks allowed; no messy foods.',
  },
  McKinney: {
    card: 'Free for Collin County residents. Out-of-county $10/year for physical items.',
    rooms:
      'Study rooms need a library account, 2 hours a day. Meeting rooms are for nonprofits and local groups.',
    food: 'Covered drinks and light snacks are fine in seating areas; no food or drink near public computers.',
  },
  Denton: {
    card: 'Free for Denton residents. Nonresidents $50/year, or $25 for six months; Corinth residents $25/year.',
    rooms:
      'Study rooms are public, first-come with no advance reservations; check in at the Service Desk, 2 hours when others are waiting. Meeting rooms are reservable by community groups; card rules and fees are not published.',
    food: 'Snack-sized prepackaged food and drinks with lids or screw-top bottles are fine; no messy, greasy or strong-smelling food, and no food in the makerspace.',
  },
  Irving: {
    card: 'Free for Irving residents. Nonresidents $40/year; Irving ISD and city employees are exempt. TexShare visitors can check out 5 items.',
    rooms:
      'Study rooms are free with a card, first-come, 2 hours. Meeting rooms $25 (residents) or $75 for up to 4 hours.',
    food: 'Pre-packaged snacks and covered drinks in designated areas only. No food at computers; no meals.',
  },
  Arlington: {
    card: 'Free with photo ID and proof of Arlington residency. Reciprocal with Mansfield and Kennedale; AISD and UTA students and staff are free. Nonresident $120/year.',
    rooms:
      'Study rooms are free with a card. Meeting rooms need a card and cost $10-120 depending on the room and user.',
    food: 'No food except in designated areas.',
  },
  Rowlett: {
    card: 'Free for any Texas resident with photo ID and proof of residency; replacement card $1.',
    rooms:
      'Meeting and study rooms can be reserved in person with a library card, free, one hour at a time.',
    food: 'Drinks must be covered; food only in designated areas.',
  },
  Coppell: {
    card: 'Non-resident card $20 for 6 months or $40 for a year.',
    rooms:
      'Reserve meeting rooms online at least 6 days ahead; a card is required and the room still needs approval. Small rooms 14+, large rooms 18+, and large rooms are for nonprofits only.',
    food: 'Snacks and water are allowed - wipe up any moisture before you leave.',
  },
  Azle: {
    card: 'Free card, no fee - you do not need to live in Azle, about an hour away counts.',
    rooms:
      'Study rooms are first-come, or reservable at the desk, for private study or small meetings. No commercial or paid use.',
    food: 'Drinks with a lid and light snacks are fine; no full meals.',
  },
  Bedford: {
    card: 'Free for Bedford, Hurst, Euless, Colleyville and North Richland Hills residents; $50/year for others.',
    rooms:
      'Three study rooms (2, 4 and 6 people) bookable on LibCal by adult cardholders in good standing, up to 1 week ahead: 3 hours a day, 9 hours a week max.',
    food: 'Water bottles in designated areas; all food and other drinks only in the lobby or patio. No group meals or alcohol.',
  },
  DeSoto: {
    card: 'Non-resident card $15/year for families outside DeSoto. Free guest computer passes need no card (age 10+).',
    rooms:
      'Study rooms are first-come, in person only, 2 hours a day, max 3 people. Meeting rooms are not available to the public.',
    food: 'Food and drinks are fine in general areas if not messy or strong-smelling; no food at computers.',
  },
  'Grand Prairie': {
    card: 'Free cards for any US resident with government ID. Non-Grand Prairie residents cannot check out some extras (MiFis, kits, Hoopla).',
    rooms: 'Main Library has 7 reservable small study rooms.',
    food: 'Covered drinks and light snacks are fine away from public computers.',
  },
  Mansfield: {
    card: 'Free for anyone 17+ with ID. Non-residents get a Mansfield card with restricted access to partner libraries; separate Arlington and Kennedale non-resident cards exist.',
    rooms:
      'Two 1-person study booths, two small rooms (up to 3) and a conference room (up to 8).',
    food: 'Covered drinks and small snacks are fine in seating areas; no food or drink around public computers.',
  },
  Benbrook: {
    card: 'Free for Benbrook residents (76126). Non-residents can get a card, and MetroShare partner cards work here. Fort Worth residents need a TexShare card.',
    rooms:
      'Small study room (1-4) and three 1-person booths, 1-2 hours, bookable up to 2 days ahead. Meeting room for nonprofit public events.',
    food: 'No eating or drinking at computer workstations.',
  },
  'Cedar Hill': {
    card: 'Free for Texas residents with proof of address (ID or recent bill within 6 months). Out-of-state fees: ?',
    rooms:
      'Book with your library card on MyLIBRO (or ask staff), up to 2 weeks ahead: 8 rooms for 5-8 people. No fee listed; limits vary from 1 to 2 hours.',
    food: 'Covered drinks and light snacks are fine in seating areas away from computers; there is also an on-site cafe.',
  },
  Duncanville: {
    card: 'Free for Duncanville, Cedar Hill, DeSoto and Lancaster residents and TexShare holders; $35/year for others (first card per household).',
    rooms:
      'One small reservable study room (up to 5 people, 3 hours a day; book same-day or next-day) plus a shared room (up to 17) that cannot be reserved.',
    food: 'Covered drinks and small snacks are allowed throughout the library; clean up any mess. Other food and open drinks only in designated areas.',
  },
  Keller: {
    card: 'Non-resident card $25/family/year ($12.50 for seniors 62+). MetroShare partner cards work free; TexShare gets a limited-access card.',
    rooms:
      'Two reservable study rooms (up to 2 hours a day) plus first-come single booths.',
    food: 'Covered drinks and snacks are fine if you are careful.',
  },
  Watauga: {
    card: 'Non-resident card $25/year, usable at all MetroShare libraries. Free for MetroShare partner cities and Bedford, Hurst and North Richland Hills.',
    rooms:
      'Six study rooms (four 2-person, two 4-6 person), first-come at the Reference Desk for 3-hour sessions; check out a key ($5 if lost).',
    food: 'Covered drinks and packaged snacks are fine, including in study rooms. No alcohol or tobacco.',
  },
  'Lake Worth': {
    card: "Free for Lake Worth residents with a driver's license. Non-resident cards: staff said they are not issued.",
    rooms:
      'Glass study/conference rooms can be reserved at the desk for quiet study or small meetings; keep the doors closed.',
    food: 'No food or drink rules (per staff).',
  },
  Hurst: {
    card: 'Free for all Texas residents (start online and bring ID and proof of address to pick up). Out-of-state residents get a temporary Internet-only card.',
    rooms:
      'One Group Study Room (up to 12 people) is free on a walk-in basis or $5 per 4-hour block to reserve in person. Larger meeting/program rooms $20–60/hour.',
    food: 'Non-alcoholic refreshments and light catered meals are allowed in rented meeting rooms; general library food and drink rules are not published.',
  },
  Euless: {
    card: 'Free for Euless, Bedford and Hurst residents, HEB ISD / Euless K-12 students and staff, and TexShare cardholders; $40/year for others. Free Computer Use Only card needs no residency.',
    rooms:
      'Five study rooms and five study pods (max 2 hours/day), reservable online by Euless cardholders age 16+.',
  },
};

// College libraries: keyed by the main library's slug (a grouped branch uses
// its parent's slug). Their rules are about visitor access, not a city card.
export const academicPolicies: Record<string, LibraryPolicy> = {
  'dallas-college-richland-library': {
    card: 'Open to the public, including El Centro per phone (its website says El Centro is excluded). Borrowing needs a TexShare card (2 items).',
    rooms: 'Study rooms are for students only, with a student ID and 2-hour limit.',
    access:
      'No ID at entry. Non-student visitors can study; Wi-Fi needs a student login and guest Wi-Fi is unconfirmed. Printing needs a Dallas College ID, so visitors cannot print. Winter break: closed Dec 24–Jan 3, reopens Jan 4 on Mon–Fri 8–5 wintermester hours; regular semester hours resume about Jan 19.',
    food: 'Snacks and sealed drinks in common areas and group study rooms; no full meals. Not near shelves or in the testing center.',
  },
  'collin-college-plano-library': {
    card: 'Open to the public. Collin County residents 16+ can get a free card (5 items).',
    rooms: 'Study rooms and computers are for students only; no reservations.',
    access:
      'No ID at entry. No guest Wi-Fi, computers or printing - bring your own device. Winter break: closed Dec 24-Jan 3, reopens Jan 4 (Mon–Fri 7:45–5 through Jan 10; Jan 11–15 hours not published). Community use is study only.',
    food: 'No food or drink except in designated areas.',
  },
  'smu-fondren-library': {
    card: 'Guests welcome during public hours. Borrowing via TexShare, clergy or Friends membership ($30-35/year).',
    rooms: 'Study rooms are for SMU students, faculty and staff only.',
    access:
      'No ID during public hours; SMU ID after hours. Guest Wi-Fi SMU_Guest (no password, 72 hours). No public computers; guest printing via a funded PaperCut account. Visitor parking: garage permit or metered street parking. Winter break: closed Dec 23-Jan 3, reopens Jan 4 (Mon–Fri 8–6 through Jan 15).',
    food: 'Drinks with a lid anywhere; food allowed in Fondren (not in special collections).',
  },
  'ut-dallas-library': {
    card: 'Open to the community. Borrowing with a TexShare card and Texas ID (5 items, 21 days).',
    rooms: 'Study rooms are for enrolled students; a Comet Card is required.',
    access:
      'A physical government photo ID and sign-in are required to enter. Sign in at the 2nd-floor desk (ends 30 minutes before closing); under 18 need an adult for community workstations. Free scanning, no visitor printing. Visitors stay only until closing. Winter break: closed Dec 19-Jan 3, reopens Jan 4.',
    food: 'Food and covered drinks allowed in most study areas; none in Special Collections. No deliveries.',
  },
  'tcc-trinity-river-library': {
    card: 'Visitors welcome. Tarrant County residents 18+ can get a courtesy card (3 items); others need TexShare.',
    rooms: 'Students reserve study rooms with a TCC ID. Visitor use: ?',
    access:
      'No ID at entry. Free TCCD-Guest Wi-Fi: request credentials with your email. Visitors can print at Wēpa stations (account plus a $5 cash card).',
  },
};
