export type AmenityValue = boolean | null;

export type NoiseLevel =
  | 'quiet'
  | 'moderate'
  | 'lively'
  | null;

export type VerifiedBy =
  | 'quiethaven'
  | 'owner'
  | null;

// What a verification pass actually covered. A listing can be verified for
// its identity and hours while its amenities and live conditions remain
// unconfirmed.
export type VerifiedField =
  | 'identity'
  | 'hours'
  | 'amenities'
  | 'conditions';

export type WeeklyHours = {
  monday: string | null;
  tuesday: string | null;
  wednesday: string | null;
  thursday: string | null;
  friday: string | null;
  saturday: string | null;
  sunday: string | null;
} | null;

export type TemporarySchedule = {
  /** Inclusive ISO date (YYYY-MM-DD). */
  from: string;
  /** Inclusive ISO date (YYYY-MM-DD). */
  until: string;
  hours: WeeklyHours;
  /**
   * Only for a schedule where every day is Closed (a break). When true, the
   * weekly hours grid shows the hours that take effect once the closure ends
   * instead of a grid of seven Closed rows. The open/closed badge still
   * uses this schedule, so the place correctly reads as closed.
   */
  showUpcomingInGrid?: boolean;
};

export type Location = {
  id: string;
  slug: string;
  name: string;
  category: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  website: string;
  hours: WeeklyHours;
  /** Optional date-bounded overrides (e.g., break closures or wintermester). */
  temporarySchedules?: TemporarySchedule[];
  amenities: {
    wifi: AmenityValue;
    outlets: AmenityValue;
    restrooms: AmenityValue;
    seating: AmenityValue;
    studyRooms: AmenityValue;
    parking: AmenityValue;
    computers: AmenityValue;
  };
  noiseLevel: NoiseLevel;
  notes?: string;
  hoursNote?: string;
  /** Short-lived notice, e.g. a holiday closure. Hidden after the date. */
  temporaryNote?: string;
  /** ISO date (YYYY-MM-DD) after which the temporary note is hidden. */
  temporaryNoteUntil?: string;
  lastVerified: string | null;
  verifiedBy: VerifiedBy;
  verifiedFields?: VerifiedField[];
  sourceUrl?: string | null;
  // Set when this location is another library of the same college. The
  // parent stays on Discover and lists the children inside its screen.
  parentSlug?: string;
};
