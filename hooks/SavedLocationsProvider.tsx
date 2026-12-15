import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

type SavedState = {
  ids: string[];
  // The listing's lastVerified date at the moment it was saved. It lets the
  // Saved screen show when details have changed since.
  versions: Record<string, string>;
};

type SavedLocationsContextValue = {
  saved: string[];
  savedVersions: Record<string, string>;
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string, version?: string | null) => void;
};

const SAVED_KEY = 'quiethaven.savedLocations';
const VERSIONS_KEY = 'quiethaven.savedVersions';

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

function parseVersions(raw: string | null): Record<string, string> {
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, string] =>
          typeof entry[1] === 'string'
      )
    );
  } catch {
    return {};
  }
}

export function SavedLocationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<SavedState>({
    ids: [],
    versions: {},
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.multiGet([SAVED_KEY, VERSIONS_KEY])
      .then((entries) => {
        setState({
          ids: parseIds(entries[0][1]),
          versions: parseVersions(entries[1][1]),
        });
      })
      .catch(() => {
        // Start empty if storage is unavailable.
      })
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;

    AsyncStorage.multiSet([
      [SAVED_KEY, JSON.stringify(state.ids)],
      [VERSIONS_KEY, JSON.stringify(state.versions)],
    ]).catch(() => {});
  }, [state, loaded]);

  const toggleSaved = useCallback(
    (id: string, version?: string | null) => {
      setState((current) => {
        const removing = current.ids.includes(id);
        const ids = removing
          ? current.ids.filter((item) => item !== id)
          : [id, ...current.ids];
        const versions = { ...current.versions };

        if (removing) delete versions[id];
        else if (version) versions[id] = version;

        return { ids, versions };
      });
    },
    []
  );

  const value = useMemo(
    () => ({
      saved: state.ids,
      savedVersions: state.versions,
      isSaved: (id: string) => state.ids.includes(id),
      toggleSaved,
    }),
    [state, toggleSaved]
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
