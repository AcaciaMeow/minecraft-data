export const DEFAULT_SETTINGS = {
  groupFamilies: true,
  showAllConditionalValues: false,
  fitColumnsToFilter: true,
  stickyNameColumn: true,
  fillCellBackground: false,
  compressFamilyCells: false,
  stripedRows: false,
} satisfies Record<string, boolean>;

export type Settings = { [K in keyof typeof DEFAULT_SETTINGS]: boolean };

const STORAGE_KEY = "mcd:settings";

function booleanSetting(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function loadSettings(): Settings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(stored) as Partial<Settings>;
    const settings: Settings = { ...DEFAULT_SETTINGS };
    for (const key of Object.keys(settings) as (keyof Settings)[]) {
      settings[key] = booleanSetting(parsed[key], DEFAULT_SETTINGS[key]);
    }
    return settings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage is optional.
  }
}
