import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export type EventName = 'app_open' | 'location_view' | 'near_me';

const LAST_OPEN_KEY = 'quiethaven.lastAppOpen';
const SELF_KEY = 'quiethaven.selfExcluded';
const SESSION_MINUTES = 30;

/**
 * Lets the developer ignore their own visits. Opening any page once with
 * ?self=1 remembers it in this browser, so the normal URL is excluded too.
 */
async function isSelfExcluded() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;

  // Local test servers (screenshot scripts, expo web) never count.
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return true;

  if (window.location.search.includes('self=1')) {
    await AsyncStorage.setItem(SELF_KEY, '1');
    return true;
  }

  return (await AsyncStorage.getItem(SELF_KEY)) === '1';
}

/**
 * app_open should count visits, not reloads: one event per 30 minutes.
 */
async function shouldLog(name: EventName) {
  // Never count developer sessions (Expo Go, Metro, local dev server).
  if (__DEV__) return false;
  if (await isSelfExcluded()) return false;
  if (name !== 'app_open') return true;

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

    // Keep the Supabase client and its dependencies out of the initial route
    // bundle. Analytics only needs them when an event is actually sent.
    const { getSupabase } = await import('./supabase');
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
