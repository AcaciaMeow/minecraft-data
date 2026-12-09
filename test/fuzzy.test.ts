import { expect, test } from "vitest";

import { createFuse } from "#lib/fuzzy.ts";

const items = [
  { key: "destroyTime", label: "Destroy time" },
  { key: "lightEmission", label: "Light emission" },
  { key: "name", label: "Name" },
];

test("fuzzy search tolerates typos and matches keys", () => {
  const fuse = createFuse(items, ["label", "key"]);
  expect(fuse.search("destry time").map(result => result.item.key)).toContain("destroyTime");
  expect(fuse.search("lightemis").map(result => result.item.key)).toContain("lightEmission");
  expect(fuse.search("name").map(result => result.item.key)[0]).toBe("name");
  expect(fuse.search("zzzz")).toEqual([]);
});
