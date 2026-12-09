import Fuse from "fuse.js";

const FUZZY_OPTIONS = {
  threshold: 0.38,
  ignoreLocation: true,
  includeScore: true,
  minMatchCharLength: 1,
};

/** A Fuse index over the given string keys, for incremental searches in small lists. */
export function createFuse<T>(items: readonly T[], keys: (keyof T & string)[]): Fuse<T> {
  return new Fuse(items, { ...FUZZY_OPTIONS, keys });
}
