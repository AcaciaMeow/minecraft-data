import { expect, test } from "vitest";

import { addRecent, getRecent, removeRecent } from "#lib/recent.ts";

function withStorage(): void {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    },
  });
}

test("recent searches are unique, newest first and capped", () => {
  withStorage();
  addRecent("blocks", " stone ");
  addRecent("blocks", "water");
  addRecent("blocks", "stone");
  expect(getRecent("blocks")).toEqual(["stone", "water"]);

  for (const query of ["a1", "b2", "c3", "d4", "e5"]) addRecent("blocks", query);
  expect(getRecent("blocks")).toEqual(["e5", "d4", "c3", "b2", "a1"]);
});

test("recent searches are removed per dataset", () => {
  withStorage();
  addRecent("blocks", "stone");
  addRecent("blocks", "water");
  addRecent("items", "epic");

  removeRecent("blocks", "stone");
  expect(getRecent("blocks")).toEqual(["water"]);
  expect(getRecent("items")).toEqual(["epic"]);
});
