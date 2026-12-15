import { getSupabase } from './supabase';

export type ConditionReportInput = {
  locationSlug: string;
  noise?: string | null;
  crowd?: string | null;
  seating?: string | null;
  wifiWorking?: boolean | null;
  outletsWorking?: boolean | null;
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
};

const notConfigured = () =>
  new Error('Community reports are not configured yet.');

async function getSignedInClient() {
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

export async function submitConditionReport(input: ConditionReportInput) {
  const supabase = await getSignedInClient();

  const { error } = await supabase.from('reports').insert({
    location_slug: input.locationSlug,
    noise: input.noise?.toLowerCase() ?? null,
    crowd: input.crowd?.toLowerCase() ?? null,
    seating: input.seating?.toLowerCase() ?? null,
    wifi_working: input.wifiWorking ?? null,
    outlets_working: input.outletsWorking ?? null,
    note: input.note?.trim() ? input.note.trim() : null,
  });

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
