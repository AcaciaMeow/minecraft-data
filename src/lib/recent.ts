import type { DatasetName } from "#data/fields.ts";

const LIMIT = 5;

function key(dataset: DatasetName): string {
  return `mcd:recent:${dataset}`;
}

export function getRecent(dataset: DatasetName): string[] {
  try {
    const value = localStorage.getItem(key(dataset));
    if (!value) return [];
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string").slice(0, LIMIT)
      : [];
  } catch {
    return [];
  }
}

export function addRecent(dataset: DatasetName, query: string): void {
  const trimmed = query.trim();
  if (trimmed.length < 2) return;
  try {
    const next = [trimmed, ...getRecent(dataset).filter(item => item !== trimmed)].slice(0, LIMIT);
    localStorage.setItem(key(dataset), JSON.stringify(next));
  } catch {
    // Recent searches are optional.
  }
}

export function removeRecent(dataset: DatasetName, query: string): void {
  try {
    const next = getRecent(dataset).filter(item => item !== query);
    localStorage.setItem(key(dataset), JSON.stringify(next));
  } catch {
    // Recent searches are optional.
  }
}
