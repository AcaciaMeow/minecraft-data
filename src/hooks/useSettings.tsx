import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { loadSettings, saveSettings, type Settings } from "#lib/settings.ts";

interface SettingsState {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsState | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const initialSettings = useRef(settings);

  const update = useCallback((patch: Partial<Settings>): void => {
    setSettings(current => ({ ...current, ...patch }));
  }, []);

  // Persist after commit, so the updater stays pure and same-tick updates are not lost.
  // Only after a real change: an untouched visit leaves storage alone.
  useEffect(() => {
    if (settings !== initialSettings.current) saveSettings(settings);
  }, [settings]);

  const value = useMemo(() => ({ settings, update }), [settings, update]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsState {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used inside SettingsProvider");
  return context;
}
