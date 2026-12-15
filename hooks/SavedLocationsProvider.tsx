import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

type SavedLocationsContextValue = {
  saved: string[];
  recent: string[];
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
  markViewed: (id: string) => void;
};

const SAVED_KEY = 'quiethaven.savedLocations';
const RECENT_KEY = 'quiethaven.recentLocations';
const MAX_RECENT = 5;

const SavedLocationsContext =
  createContext<SavedLocationsContextValue | null>(null);

function parseIds(raw: string | null): string[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

export function SavedLocationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [saved, setSaved] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.multiGet([SAVED_KEY, RECENT_KEY])
      .then((entries) => {
        setSaved(parseIds(entries[0][1]));
        setRecent(parseIds(entries[1][1]));
      })
      .catch(() => {
        // Start empty if storage is unavailable.
      });
  }, []);

  const toggleSaved = useCallback((id: string) => {
    setSaved((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [id, ...current];

      AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next)).catch(
        () => {}
      );
      return next;
    });
  }, []);

  const markViewed = useCallback((id: string) => {
    setRecent((current) => {
      const next = [
        id,
        ...current.filter((item) => item !== id),
      ].slice(0, MAX_RECENT);

      AsyncStorage.setItem(RECENT_KEY, JSON.stringify(next)).catch(
        () => {}
      );
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      saved,
      recent,
      isSaved: (id: string) => saved.includes(id),
      toggleSaved,
      markViewed,
    }),
    [saved, recent, toggleSaved, markViewed]
  );

  return (
    <SavedLocationsContext.Provider value={value}>
      {children}
    </SavedLocationsContext.Provider>
  );
}

export function useSavedLocations() {
  const context = useContext(SavedLocationsContext);

  if (!context) {
    throw new Error(
      'useSavedLocations must be used inside SavedLocationsProvider'
    );
  }

  return context;
}
