import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

import { getSupabase } from './supabase';

export type EventName = 'app_open' | 'location_view' | 'near_me';

const LAST_OPEN_KEY = 'quiethaven.lastAppOpen';
const SESSION_MINUTES = 30;

/**
 * app_open should count visits, not reloads: one event per 30 minutes.
 * Testing from your own browser can be excluded with ?self=1 in the URL.
 */
async function shouldLog(name: EventName) {
  if (name !== 'app_open') return true;

  if (
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    window.location.search.includes('self=1')
  ) {
    return false;
  }

  const last = Number(await AsyncStorage.getItem(LAST_OPEN_KEY)) || 0;
  return Date.now() - last > SESSION_MINUTES * 60 * 1000;
}

/**
 * Records a simple usage event. It carries no personal data - just the
 * event name and, for a location view, the location's slug.
 *
 * Analytics must never break the app, so every error is ignored.
 */
export async function logEvent(name: EventName, detail?: string) {
  try {
    if (!(await shouldLog(name))) return;

    const supabase = getSupabase();
    if (!supabase) return;

    await supabase.from('events').insert({ name, detail: detail ?? null });

    if (name === 'app_open') {
      await AsyncStorage.setItem(LAST_OPEN_KEY, String(Date.now()));
    }
  } catch {
    // A lost event is not worth interrupting the user.
  }
}
