import { getSupabase } from './supabase';

export type EventName = 'app_open' | 'location_view' | 'near_me';

/**
 * Records a simple usage event. It carries no personal data - just the
 * event name and, for a location view, the location's slug.
 *
 * Analytics must never break the app, so every error is ignored.
 */
export async function logEvent(name: EventName, detail?: string) {
  try {
    const supabase = getSupabase();
    if (!supabase) return;

    await supabase.from('events').insert({ name, detail: detail ?? null });
  } catch {
    // A lost event is not worth interrupting the user.
  }
}
