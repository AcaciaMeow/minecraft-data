import { expect, test } from "vitest";

import { DEFAULT_SETTINGS, loadSettings } from "#lib/settings.ts";

function withStorage(value: string | null): void {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: () => value,
      setItem: () => {},
    },
  });
}

test("settings fall back to defaults for missing or invalid values", () => {
  withStorage(null);
  expect(loadSettings()).toEqual(DEFAULT_SETTINGS);

  withStorage(
    JSON.stringify({
      showAllConditionalValues: true,
      fitColumnsToFilter: "yes",
      fillCellBackground: true,
    }),
  );
  expect(loadSettings()).toEqual({
    ...DEFAULT_SETTINGS,
    showAllConditionalValues: true,
    fillCellBackground: true,
  });
});
