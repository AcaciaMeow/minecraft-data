import { expect, test } from "vitest";

import type { Row } from "#lib/data-types.ts";
import { indexBlockTags } from "#lib/tags.ts";

test("indexes every block tag to its blocks by name", () => {
  const rows: Row[] = [
    { id: "stone", name: "Stone", blockTags: ["mineable/pickaxe", "base_stone"] },
    { id: "andesite", name: "Andesite", blockTags: ["base_stone"] },
    { id: "oak_log", name: "Oak Log", blockTags: ["logs"] },
    { id: "air", name: "Air" },
  ];

  const tags = indexBlockTags(rows);
  expect(tags.get("base_stone")).toEqual([
    { id: "andesite", name: "Andesite" },
    { id: "stone", name: "Stone" },
  ]);
  expect(tags.get("logs")).toEqual([{ id: "oak_log", name: "Oak Log" }]);
  expect(tags.get("mineable/pickaxe")).toHaveLength(1);
  expect(tags.size).toBe(3);
});
