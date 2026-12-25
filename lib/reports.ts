import { getSupabase } from './supabase';

export type ConditionReportInput = {
  locationSlug: string;
  noise?: string | null;
  crowd?: string | null;
  seating?: string | null;
  wifiWorking?: boolean | null;
  outletsWorking?: boolean | null;
  parkingAvailable?: boolean | null;
  computersAvailable?: boolean | null;
  seatingTypes?: string[] | null;
  note?: string;
};

export type LocationConditions = {
  location_slug: string;
  report_count: number;
  last_reported_at: string;
  noise: string | null;
  crowd: string | null;
  seating: string | null;
  wifi_working: boolean | null;
  outlets_working: boolean | null;
  parking_available: boolean | null;
  computers_available: boolean | null;
  seating_types: string[] | null;
};

const notConfigured = () =>
  new Error('Community reports are not configured yet.');

export async function getSignedInClient() {
  const supabase = getSupabase();
  if (!supabase) throw notConfigured();

  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (data.session) return supabase;

  // Anonymous sign-in: no account UI, but reports still have an identity
  // for rate limiting and moderation.
  const { error: signInError } = await supabase.auth.signInAnonymously();
  if (signInError) throw signInError;

  return supabase;
}

/** Submits a report and returns its id so the sender can undo it. */
export async function submitConditionReport(
  input: ConditionReportInput
): Promise<string> {
  const supabase = await getSignedInClient();

  const payload: Record<string, unknown> = {
    location_slug: input.locationSlug,
    noise: input.noise?.toLowerCase() ?? null,
    crowd: input.crowd?.toLowerCase() ?? null,
    seating: input.seating?.toLowerCase() ?? null,
    wifi_working: input.wifiWorking ?? null,
    outlets_working: input.outletsWorking ?? null,
    note: input.note?.trim() ? input.note.trim() : null,
  };

  // Only send the amenity columns when they were answered, so an older
  // database without them still accepts the report.
  if (input.parkingAvailable != null) {
    payload.parking_available = input.parkingAvailable;
  }
  if (input.computersAvailable != null) {
    payload.computers_available = input.computersAvailable;
  }
  if (input.seatingTypes?.length) {
    payload.seating_types = input.seatingTypes;
  }

  const { data, error } = await supabase
    .from('reports')
    .insert(payload)
    .select('id')
    .single<{ id: string }>();

  if (error) throw error;
  return data.id;
}

/** The current session's latest report for a location, if any. */
export async function fetchMyLatestReportId(
  slug: string
): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();
  if (sessionError) throw sessionError;

  const userId = sessionData.session?.user.id;
  if (!userId) return null;

  const { data, error } = await supabase
    .from('reports')
    .select('id')
    .eq('location_slug', slug)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle<{ id: string }>();

  if (error) throw error;
  return data?.id ?? null;
}

/** Deletes one of the current session's own reports (enforced by RLS). */
export async function deleteMyReport(id: string) {
  const supabase = getSupabase();
  if (!supabase) throw notConfigured();

  const { error } = await supabase.from('reports').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchLocationConditions(
  slug: string
): Promise<LocationConditions | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('location_conditions')
    .select('*')
    .eq('location_slug', slug)
    .maybeSingle<LocationConditions>();

  if (error) throw error;
  return data;
}
