# QuietHaven location verification — 2026-12-14

Scope: the 15 records in [`data/locations.ts`](../../data/locations.ts).

**What "verified" means here:** the location's identity (name + address) and its
weekly hours were checked against an operator or venue website on the date
above. It does **not** mean amenities or live conditions were verified. Those
remain unknown unless stated otherwise.

## Summary

| | |
|---|---|
| Listings checked | 15 |
| Identity corrections | 4 (Richardson, Plano, Rosalind, SMU) |
| Addresses confirmed | 11 |
| Weekly hour schedules recorded | 15 |
| Semester-dependent hour schedules | 4 (Dallas College, UT Dallas, Collin College, SMU) |
| Official hours source unavailable | 1 (Scooter's) |
| Conflicting hours across official pages | 1 (Rosalind) |
| Live conditions verified | **0** |

Live conditions (noise, crowd, seating right now) cannot be verified from a
website. They only exist as community reports, must expire quickly, and must
never be presented as verified facts. All 15 records keep
`noiseLevel: null` and no live-condition data.

## Results

| # | Listing | Address | Hours | State | Official source |
|---|---|---|---|---|---|
| 1 | Garland Central Library | 625 Austin St, Garland, TX 75040 | Mon–Thu 9–8; Fri–Sat 10–6; Sun 2–6 | Verified | [Garland Library](https://library.garlandtx.gov/3526/Locations-Hours) |
| 2 | North Garland Library | 3845 N Garland Ave, Garland, TX 75040 | Mon closed; Tue/Thu 12–8; Wed/Fri/Sat 10–6; Sun closed | Verified | [Garland Library](https://library.garlandtx.gov/3526/Locations-Hours) |
| 3 | South Garland Library | 4845 Broadway Blvd, Garland, TX 75043 | Mon closed; Tue/Thu 12–8; Wed/Fri/Sat 10–6; Sun closed | Verified | [Garland Library](https://library.garlandtx.gov/3526/Locations-Hours) |
| 4 | Richardson Public Library | **421 W. Arapaho Rd, Richardson, TX 75080** | Mon–Thu 9–9; Fri–Sat 10–6; Sun 2–6 | Corrected; address in flux | [Richardson hours](https://www.cor.net/departments/public-library/about-richardson-public-library/hours-contact-information) |
| 5 | Plano Public Library | **2501 Coit Rd, Plano, TX 75075** | Mon–Thu 9–9; Fri 9–6; Sat 10–6; Sun 1–5 | Corrected; branch identity unresolved | [Plano Library](https://www.plano.gov/visit-the-library) |
| 6 | Rowlett Public Library | 3900 Main St, Suite 200, Rowlett, TX 75088 | Mon–Thu 9:30–8:30; Fri–Sat 9:30–5:30; Sun closed | Verified | [Rowlett Library](https://rowletttx.gov/93/Library) |
| 7 | 1418 Coffee | 1418 K Ave, Plano, TX 75074 | Mon–Fri 6–9; Sat 8–9; Sun 8–5 | Verified | [1418 Coffee](https://www.1418coffee.com/locations) |
| 8 | Rosalind Coffee | **107 N 6th St, Garland, TX 75040** | Conflicting: contact page Mon–Thu 7–3, Fri 7–5, Sat 8–5, Sun 8–3 | Corrected; hours conflict | [Rosalind](https://www.rosalindcoffeetx.com/pages/contact) |
| 9 | Black Rock Coffee Bar | 5200 N Garland Ave, Garland, TX 75040 | Mon–Fri 5–8; Sat–Sun 6–8 | Verified | [Black Rock](https://www.br.coffee/locations/garland-ave-george-bush-toll-rd) |
| 10 | Scooter's Coffee | 2904 Lavon Dr, Garland, TX 75040 | Daily 5:30–8 (third-party listings agree) | Address verified; hours low confidence | [Scooter's](https://scooterscoffee.com/) |
| 11 | Mudleaf Coffee | 3100 Independence Pkwy, Suite 300, Plano, TX 75075 | Mon–Sat 7–8; Sun closed | Verified | [Mudleaf](https://mudleafcoffee.com/) |
| 12 | Dallas College Richland Library | 12800 Abrams Rd, Dallas, TX 75243 | Regular term Mon–Thu 8–8; Fri 8–5; Sat 9–2; Sun closed | Verified; semester-dependent | [Dallas College](https://www.dallascollege.edu/libraries) |
| 13 | UT Dallas Library | 800 W. Campbell Rd, Richardson, TX 75080 | Visitors Mon–Thu 7:30–10pm; Fri 7:30–8; Sat 9–6; Sun 11–8 | Verified; semester-dependent | [UT Dallas visitors](https://library.utdallas.edu/about-the-library/contacts-hours-location/visitor-information) |
| 14 | Collin College Plano Library | 2800 E Spring Creek Pkwy, Plano, TX 75074 | Fall: Mon–Thu 7:45–8; Fri 7:45–5; Sat 8–4; Sun closed | Verified; semester-dependent | [Collin hours](https://www.collin.edu/library/hours) |
| 15 | SMU Fondren Library | **6414 Robert S. Hyer Ln, Dallas, TX 75205** | Public: Mon–Fri 7:30–9; Sat 10–6; Sun 10–9 | Corrected; semester-dependent | [SMU Fondren](https://www.smu.edu/libraries/locations/fondren/hours) |

## Details worth acting on

- **Richardson moved.** The record said `900 Civic Center Dr`, the pre-renovation
  address. The library reopened at `421 W. Arapaho Rd` on 2026-11-21. The city's
  hours page still shows the temporary `2360 Campbell Creek Blvd` location in
  places, so the official pages currently disagree with each other. Confirm by
  phone (972-744-4350) before publishing the address as final. A local
  confirmed on r/dfw in Dec 2026 that Arapaho is the permanent address; that is
  community evidence, not an official source.
- **Plano was not a real branch.** `1515 H Ave` does not match any of Plano's
  five libraries. The system is headquartered with Haggard at `2501 Coit Rd`.
  This should eventually be split into five branch records, and Haggard is
  scheduled to close for construction beginning January 1.
- **Rosalind is in Garland, not McKinney.** The record had
  `107 N Kentucky St, McKinney`. The shop is at `107 N 6th St, Garland, TX
  75040`. Its homepage and contact page also disagree on closing times, so the
  hours are marked low confidence (972-494-9449).
- **SMU Fondren is 6414, not 6404.** `6404 Robert S Hyer Ln` is the neighboring
  DeGolyer Library. Fondren is `6414 Robert S. Hyer Lane`.

## Caveats

- **Academic hours change by semester, finals, and breaks.** The recorded
  schedules are regular-term hours; each record carries a `hoursNote`.
- **Scooter's** is a drive-thru format. Its official store page returned 404
  during the check, so hours come from consistent third-party listings and are
  marked low confidence.
- **Amenities were not re-verified.** Values such as seating and restrooms are
  legacy data. Several are doubtful for drive-thru locations. They should be
  checked in person or with the venue before being presented as confirmed.
- **Visitor policies** were only verified where the official source states them
  (UT Dallas requires a physical government photo ID; SMU public access is
  limited to listed hours).

## Recommended next steps

1. Geocode all 15 addresses and manually check the coordinates.
2. Split the Plano record into its five branches (or point to a specific one).
3. Confirm Richardson's final address and Rosalind's hours by phone.
4. Re-check academic library hours at the start of each term.
5. Build community reporting before claiming any live noise, crowd, or seating
   data. Reports need expiry, confidence, and abuse limits.

## 2026-12-15: academic library parking and links

Checked the four academic libraries' parking and website links.

- **UT Dallas** – visitor hours re-confirmed exactly against the visitor page
  (Mon–Thu 7:30–10pm, Fri 7:30–8, Sat 9–6, Sun 11–8). Parking confirmed: the
  official [parking map](https://services.utdallas.edu/download/Parking_Map.pdf)
  marks visitor parking and visitor permit sales.
- **SMU Fondren** – address re-confirmed as 6414 Robert S. Hyer Ln. The
  [visitor parking map](https://www.smu.edu/-/media/site/businessfinance/campus-services/parkingandcardservices/visitor-parking-map-2026-27.pdf)
  lists Fondren Library Center as a visitor parking venue. The website link now
  points at the Fondren page instead of the system-wide libraries page.
- **Collin College Plano** – address confirmed. The
  [library directions](https://www.collin.edu/library/directions.html) reference
  Parking Lot 9 next to the library. Intersession note corrected: Dec 14–23 is
  Mon–Fri 7:45–5, weekends closed
  ([hours](https://www.collin.edu/library/hours/index.html#plano)). The website
  link now points at the Plano section.
- **Dallas College Richland** – the official Women's Wellness page states
  [visitor parking is available in Parking Lot W](https://www.dallascollege.edu/resources/health-centers/womens-clinic).
  The libraries page lists Richland at Lavaca Hall L100 with Mon–Thu 8–8,
  Fri 8–5, Sat 9–2.

Parking is now marked confirmed for all four academic libraries. Public
libraries and coffee shops still show "?" for parking: that means unknown, not
"no parking".

### Dallas College expanded to all seven campus libraries

The [Dallas College libraries page](https://www.dallascollege.edu/resources/learning-commons/library/)
lists seven campuses with the same regular-term hours: Mon–Thu 8–8, Fri 8–5,
Sat 9–2, Sun closed. Richland stays the group's main card; Brookhaven
(3939 Valley View Ln), Cedar Valley (3030 N. Dallas Ave), Eastfield
(3737 Motley Dr), El Centro (801 Main St), Mountain View (4849 W. Illinois Ave)
and North Lake (5001 N. MacArthur Blvd) are listed inside it. Study rooms are
available at every campus (first-come, first-served) and visitor parking is
documented for each campus by the
[Women's Wellness clinic page](https://www.dallascollege.edu/resources/health-centers/womens-clinic).

Also added the J. Erik Jonsson Central Library (1515 Young St): Mon 9–8,
Tue 9–5, Wed 9–8, Thu 9–5, Fri 9–4, Sat 9–4, Sun closed, from the
[Dallas Public Library hours table](https://www.dallaslibrary.org/about/hours).

### More DFW libraries

- **George W. Hawkes Downtown Library** (Arlington), 100 S. Center St:
  Mon–Thu 9–9, Fri–Sat 9–6, Sun 2–6
  ([Arlington locations](https://arlingtonlibrary.org/locations)).
- **Roy & Helen Hall Memorial Library** (McKinney), 101 E. Hunt St:
  Mon–Thu 8–7, Fri–Sun 10–6. Reopened Dec 5, 2026 after renovation; city pages
  have disagreed on its hours, so the record says to call first.
- **John & Judy Gay Library** (McKinney), 6861 W. Eldorado Pkwy:
  Mon–Thu 10–9, Fri–Sun 10–6. The city's computer-services page documents its
  Wi-Fi and public computers.
- **Fort Worth Central Library was checked and skipped**: the 500 W 3rd St
  building closed permanently in 2023.

### Coffee shops and college libraries

- **White Rock Coffee - Lakewood**, 6312 La Vista Dr, Dallas: daily 6–7
  ([official locations page](https://whiterockcoffee.com/pages/wrc-coffee-shop-locations-2)).
- **Callier Library** (UT Dallas), 1966 Inwood Rd, Dallas: Mon–Fri
  7:30–1:30 and 2–4, weekends closed; winter break Dec 21–Jan 3
  ([Callier page](https://library.utdallas.edu/about-the-library/callier-library/)).
  It was listed inside the UT Dallas card as a branch; removed on 1 Jan 2027 (closed to the public).
- **Houndstooth, Merit, Davis Street Espresso**: their official pages don't
  publish hours in readable text, so they are not added yet.
- **SMU Hamon and Underwood**: hours change weekly on LibCal and the public
  hours row is ambiguous, so they are deferred until a stable source is picked.

### La La Land Kind Cafe

Three of the chain's DFW cafes were added from its
[official locations page](https://www.lalalandkindcafe.com/pages/locations):
Oak Lawn (3330 Oak Lawn Ave, daily 6:30–7), Richardson (242 W Campbell Rd,
daily 6:30–8) and Plano (2301 Preston Rd, daily 6:30–7). Only three of the
chain's nine DFW stores were added so the directory does not become one
company's list. Frisco, Addison and Lovers Lane followed later from the same
page, bringing the chain's DFW entries to six.

*Note (1 Jan 2027): the Oak Lawn cafe was removed from the directory at the
owner's request as unsuitable for studying.*

*Note (1 Jan 2027): all remaining La La Land Kind Cafe locations (Plano,
Frisco, Addison and Lovers Lane) were also removed at the owner's request as
not ideal for studying. The directory no longer lists any La La Land Kind
Cafe.*

Also checked but not added: UNT Willis Library (LibCal currently shows only
intersession hours), TCU and TWU (no readable hours table).

Scooter's Coffee was removed on 2026-12-21: it is drive-thru-focused with no
confirmed seating, so it is not a study space.

### Cafe Brazil

Two of the chain's six locations were added from their official pages:
Richardson (2071 N. Central Expy, open 24 hours, near UTD) and University Park
(6420 N. Central Expy, open 24 hours, across from SMU). The chain's other
locations were not added in this pass.

### White Rock Coffee

Three more Dallas shops from the same official page: Lake Highlands
(10105 E NW Hwy, daily 6–8), Preston Hollow (5930 D Royal Ln, daily 6–7) and
University Park (6715 Hillcrest Ave, daily 6–6). The drive-thru-only Express
location and the weekday-only Preston Center shop were left out on purpose.

### Denton and Irving

- **Denton** ([official hours page](https://library.cityofdenton.com/screens/dpl_hours.html)):
  North Branch (3020 N. Locust St) Mon–Wed 9–9, Thu–Sat 9–6, Sun 1–5;
  Emily Fowler (502 Oakland St) Mon 9–6, Tue 9–9, Wed 9–6, Thu 9–9,
  Fri–Sat 9–6, Sun 1–5; South Branch (3228 Teasley Ln) Mon–Tue 9–6,
  Wed–Thu 9–9, Fri–Sat 9–6, Sun 1–5.
- **South Irving Library**, 601 Schulze Dr: Mon–Thu 10–9, Fri–Sat 10–6,
  Sun 1–5, from the city page, which also documents free Wi-Fi and public PCs.
  It closes Jan 6 to mid-February 2027 for building work.

### Dallas Public Library branches

Three branches added from their official pages (address and weekly hours):
Audelia Road (10045 Audelia Rd), Lakewood (6121 Worth St) and Preston Royal
(5626 Royal Ln). All three: Mon–Tue 9–5, Wed–Thu 9–8, Fri 9–5, Sat 9–4,
Sun closed. Preston Royal also lists a study room.

Three more followed: Renner Frankford (6400 Frankford Rd; closed Mondays),
Timberglen (18505 Midway Rd) and Vickery Park (8333 Park Ln), each with the
hours listed on its own branch page. Collin College's other campuses were
checked but not added: its LibCal shows only the holiday-closure week right
now, so regular hours could not be verified.

Seven more followed in the same pass: Forest Green (9619 Greenville Ave),
Hampton-Illinois (2951 S. Hampton Rd; closed Mondays), Kleberg-Rylie
(1301 Edd Rd), Lochwood (11221 Lochwood Blvd), Mountain Creek
(6102 Mountain Creek Pkwy), Polk-Wisdom (7151 Library Ln) and Prairie Creek
(9609 Lake June Rd).

## 2026-12-16: Plano split into its five branches

The single "Plano Public Library" record (Haggard) became five branch records,
verified on the city site: Davis (7501-B Independence Pkwy), Haggard
(2501 Coit Rd), Harrington (1501 18th St), Parr (6200 Windhaven Pkwy) and
Schimelpfenig (5024 Custer Rd). All five share the same hours: Mon–Thu 9–9,
Fri 9–6, Sat 10–6, Sun 1–5. Wi-Fi, restrooms, free study rooms and computers
are listed by every branch page; parking is documented for Haggard (city page)
and Davis (the city's library strategic plan mentions its parking lot), so the
other three keep "?".

### Parking pass on the remaining venues

- **Richardson Public Library** – parking confirmed by the city's reopening
  notice, which also mentions an overflow lot and shuttle.
- **Plano Haggard Library** – the city page refers to the library's parking
  lot (closed with the library from Jan 1 for roof/window work) and lists
  computers among the branch features. Official hours re-confirmed and match
  the app: Mon–Thu 9–9, Fri 9–6, Sat 10–6, Sun 1–5.
- **Rowlett Public Library** – its official FAQ covers public computers, so
  computers is confirmed. Parking is not mentioned anywhere on the city page.
- **1418 Coffee, Rosalind, Black Rock, Scooter's, Mudleaf** – their official
  pages do not mention parking or computers (checked by searching each page).
  They stay unknown rather than being guessed.


## 2026-12-22: seating types

Checked every coffee shop's official site for seating types. Only four confirm anything:
- Mudleaf (Mudroom): a 14-foot table, 3 bar seats, a couch and two chairs.
- White Rock Coffee - Lake Highlands: patio.
- Cafe Brazil - Richardson: outdoor patio.
- Arwa Yemeni Coffee - Richardson: outdoor courtyard.

The other shops publish address and hours but no interior detail, which is why the report sheet is getting an optional seating-type field.


## 2026-12-24: Hurst, Euless, and Dallas College wintermester

- **Hurst Public Library** (`901 Precinct Line Rd, Hurst, TX 76053`) added from official City of Hurst pages (`hursttx.gov`): Mon/Wed/Fri/Sat 10 AM–6 PM, Tue/Thu 10 AM–8 PM, Sun closed; Wi-Fi, public computers, Group Study Room (up to 12; free walk-in or $5/4-hr reservation), and south-side public parking confirmed.
- **Mary Lib Saleh Euless Public Library** (`201 N. Ector Dr, Euless, TX 76039`) added from official City of Euless pages (`eulesstx.gov` and `librarycalendar.com`): Mon–Tue 9 AM–6 PM, Wed–Thu 9 AM–8 PM, Fri–Sat 9 AM–5 PM, Sun 1–5 PM (closed Dec 24–25 for Christmas); Wi-Fi, plenty of outlets, workspace/lounge/reading nooks seating, 5 study rooms + 5 study pods, and public computers confirmed.
- **Dallas College (all 7 campus libraries)** updated with date-bounded `temporarySchedules` and `temporaryNote`: closed for winter break Dec 24–Jan 3, Mon–Fri 8 AM–5 PM (closed weekends) during wintermester Jan 4–18, returning to regular semester hours when Spring 2027 begins Jan 19.


## 2027-01-01: owner-confirmed updates for seven libraries

Updated from owner-confirmed Google AI results (1 Jan 2027). No entries were added or removed; the directory still lists 87 locations.

- **Garland Central Library** (id 1): outlets confirmed in open seating and study rooms; public computers; study nooks plus rooms for 4 or 6 (Garland card, 2-hour limit when busy); free lot and street parking. The expired "Closed Jan 1" holiday banner was removed (the Garland holiday override was dropped for all three Garland branches because it is past).
- **North Garland Library** (id 2): under renovations; only Saturday 10-6 and Sunday closed are confirmed, Monday-Friday are `null` (Unknown); outlets `?`; rooms up to 4, 2 hours, card required; computers; free lot.
- **South Garland Library** (id 3): Saturday 10-6, Sunday closed confirmed, Monday-Friday `null`; outlets `?`; rooms up to 8; computers and loaner laptops; free lot.
- **Richardson Public Library** (id 4): free Wi-Fi, free lot, carrel power strips, study rooms; table outlets `?`; phone (972) 744-4350. Hours unchanged.
- **Rowlett Public Library** (id 6): free Wi-Fi, study rooms, free street parking (Martin Dr, Main St); the 3901 Main St lot is towed; outlets `?`. Hours unchanged.
- **Harrington Library, Plano** (id 17): free Wi-Fi, outlets at tables and carrels, free lot plus 2-hour street parking, free study rooms with a Plano card. Hours unchanged. The app keeps the address as `1501 18th St`.
- **J. Erik Jonsson Central Library** (id 20): free Wi-Fi, guest computer use, free garage via 1541 Wood St during hours only (7'3" clearance), metered street and paid lots, free study rooms (2-hour daily limit); table outlets `?`. Hours changed to Mon closed, Tue/Thu 9-8, Wed/Fri 9-5, Sat/Sun 9-4.

Unconfirmed items stay `?`: table outlets (Richardson, Rowlett, North/South Garland, Jonsson) and non-cardholder study-room rules (Richardson, Rowlett, Harrington, Jonsson). See `open-calls.md`.


## 2027-01-01: campus libraries and cafés

Owner-confirmed updates (1 Jan 2027, partly via Google AI). **Callier Library (UT Dallas) was removed** because it is closed to the public, so the directory now lists 86 locations (80 top-level + 6 grouped Dallas College branches).

- **Dallas College (all 7 campuses)**: regular hours from about Jan 19 (Mon–Thu 8–8, Fri 8–5, Sat 9–2, Sun closed) are the base hours; closed through Jan 3; wintermester Jan 4–18 Mon–Fri 8–5. The hours grid no longer shows seven Closed rows during the break: it shows the hours that follow the closure. Non-students can enter and study; outlets at tables confirmed; free parking except El Centro (paid meters/garages only). Guest Wi-Fi for non-students is unconfirmed (`?`).
- **UT Dallas (McDermott Library)**: public study with physical government photo ID and 2nd-floor sign-in; free UTDGuest Wi-Fi; outlets at tables; parking is not always free (2 free Green passes per week, free Fri after 5 PM and weekends, otherwise $3/hr), so it is `?`. Jan 4–15 hours: Mon–Fri 7–6, Sat Jan 9 9–6, Sun Jan 10 11–6.
- **Collin College Spring Creek**: community can study; Wi-Fi, computers and study rooms are not for community use; free visitor parking; table outlets `?`. Jan 4–10 Mon–Fri 7:45–5; Jan 11–15 hours not published (shown as Unknown).
- **SMU Fondren**: guests welcome in public hours; free guest Wi-Fi; outlets; no public computers; visitor parking is paid. Jan 4–15 Mon–Fri 8–6, closed Jan 9–10.
- **TCC Trinity River**: visitors may study; free TCCD-Guest Wi-Fi (request credentials by email); free visitor parking; table outlets `?`. Regular hours Mon–Thu 7:30–9, Fri 7:30–5, Sat 10–4, Sun closed.
- Cafés and coffee shops confirmed 1 Jan 2027 had their checked date updated (White Rock Coffee x4, Cafe Brazil x2, Rosalind, Mudleaf, 1418 Coffee, Miao); no amenity or hours values changed for them.
- **Hurst Public Library** (id 83) was re-confirmed on 1 Jan 2027 (via Google AI); checked date updated, no hours or amenity values changed.
