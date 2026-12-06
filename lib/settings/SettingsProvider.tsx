import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StorageKeys, readJSON, writeJSON } from '../storage/store';

export type AppSettings = {
  autoplayNext: boolean;
  defaultAudioOnly: boolean;
  autoAudioOnlyInBackground: boolean;
  dataSaver: boolean;
  wifiOnlyDownloads: boolean;
  reduceMotion: boolean;
  simulateOffline: boolean;
  cacheLimitMb: number;
};

export const defaultSettings: AppSettings = {
  autoplayNext: true,
  defaultAudioOnly: false,
  autoAudioOnlyInBackground: true,
  dataSaver: false,
  wifiOnlyDownloads: true,
  reduceMotion: false,
  simulateOffline: false,
  cacheLimitMb: 256,
};

type SettingsContextValue = {
  settings: AppSettings;
  update: (patch: Partial<AppSettings>) => void;
  ready: boolean;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    readJSON<Partial<AppSettings>>(StorageKeys.settings, {}).then((stored) => {
      if (!alive) return;
      setSettings((prev) => ({ ...prev, ...stored }));
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const update = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void writeJSON(StorageKeys.settings, next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ settings, update, ready }), [settings, update, ready]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
