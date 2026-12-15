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
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
};

const SAVED_KEY = 'quiethaven.savedLocations';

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

  useEffect(() => {
    AsyncStorage.getItem(SAVED_KEY)
      .then((stored) => setSaved(parseIds(stored)))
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

  const value = useMemo(
    () => ({
      saved,
      isSaved: (id: string) => saved.includes(id),
      toggleSaved,
    }),
    [saved, toggleSaved]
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
