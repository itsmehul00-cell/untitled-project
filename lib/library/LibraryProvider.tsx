import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { StorageKeys, readJSON, writeJSON } from '../storage/store';
import { VideoItem } from '../data/catalog';

export type HistoryEntry = {
  id: string;
  watchedAt: string;
  position: number;
};

export type DownloadEntry = {
  id: string;
  state: 'queued' | 'downloading' | 'paused' | 'done';
  progress: number;
  sizeMb: number;
  quality: string;
  updatedAt: string;
};

type LibraryContextValue = {
  history: HistoryEntry[];
  saved: string[];
  subscriptions: string[];
  searchHistory: string[];
  downloads: DownloadEntry[];
  isSaved: (id: string) => boolean;
  isSubscribed: (channelId: string) => boolean;
  toggleSaved: (id: string) => void;
  toggleSubscription: (channelId: string) => void;
  recordWatch: (id: string, position: number) => void;
  removeHistory: (id: string) => void;
  clearHistory: () => void;
  pushSearch: (query: string) => void;
  removeSearch: (query: string) => void;
  clearSearches: () => void;
  startDownload: (item: VideoItem, quality: string, sizeMb: number) => void;
  toggleDownloadPause: (id: string) => void;
  removeDownload: (id: string) => void;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

const MAX_SEARCH_HISTORY = 12;
const MAX_HISTORY = 40;

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [subscriptions, setSubscriptions] = useState<string[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [downloads, setDownloads] = useState<DownloadEntry[]>([]);
  const timers = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  useEffect(() => {
    let alive = true;
    (async () => {
      const [h, s, sub, sh, d] = await Promise.all([
        readJSON<HistoryEntry[]>(StorageKeys.history, []),
        readJSON<string[]>(StorageKeys.saved, []),
        readJSON<string[]>(StorageKeys.subscriptions, []),
        readJSON<string[]>(StorageKeys.searchHistory, []),
        readJSON<DownloadEntry[]>(StorageKeys.downloads, []),
      ]);
      if (!alive) return;
      setHistory(h);
      setSaved(s);
      setSubscriptions(sub);
      setSearchHistory(sh);
      setDownloads(d.map((entry) => (entry.state === 'downloading' ? { ...entry, state: 'paused' } : entry)));
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const map = timers.current;
    return () => {
      Object.values(map).forEach((t) => clearInterval(t));
    };
  }, []);

  const persist = useCallback(<K extends keyof typeof StorageKeys>(
    key: K,
    value: unknown
  ) => {
    void writeJSON(StorageKeys[key], value);
  }, []);

  const isSaved = useCallback((id: string) => saved.includes(id), [saved]);
  const isSubscribed = useCallback((channelId: string) => subscriptions.includes(channelId), [
    subscriptions,
  ]);

  const toggleSaved = useCallback(
    (id: string) => {
      setSaved((prev) => {
        const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
        persist('saved', next);
        return next;
      });
    },
    [persist]
  );

  const toggleSubscription = useCallback(
    (channelId: string) => {
      setSubscriptions((prev) => {
        const next = prev.includes(channelId)
          ? prev.filter((x) => x !== channelId)
          : [channelId, ...prev];
        persist('subscriptions', next);
        return next;
      });
    },
    [persist]
  );

  const recordWatch = useCallback(
    (id: string, position: number) => {
      setHistory((prev) => {
        const next: HistoryEntry[] = [
          { id, watchedAt: new Date().toISOString(), position },
          ...prev.filter((entry) => entry.id !== id),
        ].slice(0, MAX_HISTORY);
        persist('history', next);
        return next;
      });
    },
    [persist]
  );

  const removeHistory = useCallback(
    (id: string) => {
      setHistory((prev) => {
        const next = prev.filter((entry) => entry.id !== id);
        persist('history', next);
        return next;
      });
    },
    [persist]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    persist('history', []);
  }, [persist]);

  const pushSearch = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;
      setSearchHistory((prev) => {
        const next = [trimmed, ...prev.filter((q) => q !== trimmed)].slice(0, MAX_SEARCH_HISTORY);
        persist('searchHistory', next);
        return next;
      });
    },
    [persist]
  );

  const removeSearch = useCallback(
    (query: string) => {
      setSearchHistory((prev) => {
        const next = prev.filter((q) => q !== query);
        persist('searchHistory', next);
        return next;
      });
    },
    [persist]
  );

  const clearSearches = useCallback(() => {
    setSearchHistory([]);
    persist('searchHistory', []);
  }, [persist]);

  const startDownload = useCallback(
    (item: VideoItem, quality: string, sizeMb: number) => {
      setDownloads((prev) => {
        const existing = prev.find((d) => d.id === item.id);
        if (existing) {
          const next = prev.map((d) =>
            d.id === item.id ? { ...d, state: 'downloading' as const, updatedAt: new Date().toISOString() } : d
          );
          persist('downloads', next);
          return next;
        }
        const next: DownloadEntry[] = [
          {
            id: item.id,
            state: 'downloading',
            progress: 0,
            sizeMb,
            quality,
            updatedAt: new Date().toISOString(),
          },
          ...prev,
        ];
        persist('downloads', next);
        return next;
      });

      if (timers.current[item.id]) return;
      timers.current[item.id] = setInterval(() => {
        setDownloads((prev) => {
          const next = prev.map((d) => {
            if (d.id !== item.id) return d;
            if (d.state !== 'downloading') return d;
            const progress = Math.min(100, d.progress + 4 + Math.round(Math.random() * 6));
            const updated = { ...d, progress, state: progress >= 100 ? ('done' as const) : d.state };
            return updated;
          });
          persist('downloads', next);
          return next;
        });
      }, 700);
    },
    [persist]
  );

  const toggleDownloadPause = useCallback(
    (id: string) => {
      setDownloads((prev) => {
        const next = prev.map((d) =>
          d.id === id
            ? { ...d, state: d.state === 'downloading' ? ('paused' as const) : ('downloading' as const) }
            : d
        );
        persist('downloads', next);
        return next;
      });
    },
    [persist]
  );

  const removeDownload = useCallback(
    (id: string) => {
      const timer = timers.current[id];
      if (timer) {
        clearInterval(timer);
        delete timers.current[id];
      }
      setDownloads((prev) => {
        const next = prev.filter((d) => d.id !== id);
        persist('downloads', next);
        return next;
      });
    },
    [persist]
  );

  const value = useMemo<LibraryContextValue>(
    () => ({
      history,
      saved,
      subscriptions,
      searchHistory,
      downloads,
      isSaved,
      isSubscribed,
      toggleSaved,
      toggleSubscription,
      recordWatch,
      removeHistory,
      clearHistory,
      pushSearch,
      removeSearch,
      clearSearches,
      startDownload,
      toggleDownloadPause,
      removeDownload,
    }),
    [
      history,
      saved,
      subscriptions,
      searchHistory,
      downloads,
      isSaved,
      isSubscribed,
      toggleSaved,
      toggleSubscription,
      recordWatch,
      removeHistory,
      clearHistory,
      pushSearch,
      removeSearch,
      clearSearches,
      startDownload,
      toggleDownloadPause,
      removeDownload,
    ]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used inside LibraryProvider');
  return ctx;
}
