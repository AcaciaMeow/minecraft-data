import { expect, test } from "vitest";

import type { Dataset, FieldInfo, Row } from "#lib/data-types.ts";
import { fieldValueExists } from "#lib/query/values.ts";

const effect: FieldInfo = { key: "effect", group: "Movement", label: "Effect", kind: "mixed", nullable: false };
const liquid: FieldInfo = { key: "liquid", group: "Behavior", label: "Liquid", kind: "boolean", nullable: false };
const id: FieldInfo = { key: "id", group: "Identity", label: "ID", kind: "string", nullable: false };
const name: FieldInfo = { key: "name", group: "Identity", label: "Name", kind: "string", nullable: false };

const rows: Row[] = [
  { id: "slime_block", name: "Slime Block", effect: "partial", liquid: false },
  { id: "honey_block", name: "Honey Block", effect: true, liquid: false },
  { id: "water", name: "Water", effect: false, liquid: true },
];

function dataset(fields: FieldInfo[]): Dataset {
  return {
    name: "blocks",
    version: "test",
    rows,
    fields,
    facets: new Map(),
    mapColors: {},
    emojis: {},
    tagBlocks: new Map(),
  };
}

test("mixed values must exist in the dataset", () => {
  const data = dataset([effect]);
  expect(fieldValueExists(data, effect, "partial")).toBe(true);
  expect(fieldValueExists(data, effect, true)).toBe(true);
  expect(fieldValueExists(data, effect, false)).toBe(true);
  expect(fieldValueExists(data, effect, "foo")).toBe(false);
  expect(fieldValueExists(data, effect, "Partial")).toBe(true);
  // Exact numbers are thresholds, so range comparisons may target absent values.
  expect(fieldValueExists(data, effect, 42)).toBe(true);
});

test("boolean fields accept both literals even when the data only holds one", () => {
  expect(fieldValueExists(dataset([liquid]), liquid, false)).toBe(true);
  expect(fieldValueExists(dataset([liquid]), liquid, true)).toBe(true);
});

test("declared literals exist even when no row holds them", () => {
  const rarity: FieldInfo = {
    key: "rarity",
    group: "Items",
    label: "Rarity",
    kind: "string",
    literals: ["mythic"],
    nullable: false,
  };
  expect(fieldValueExists(dataset([rarity]), rarity, "mythic")).toBe(true);
  expect(fieldValueExists(dataset([rarity]), rarity, "unknown")).toBe(false);
});

test("ids match the dataset case-insensitively and names match too", () => {
  const data = dataset([id, name]);
  expect(fieldValueExists(data, id, "slime_block")).toBe(true);
  expect(fieldValueExists(data, id, "foo")).toBe(false);
  expect(fieldValueExists(data, name, "Slime Block")).toBe(true);
  expect(fieldValueExists(data, name, "slime block")).toBe(true);
  expect(fieldValueExists(data, name, "Foo")).toBe(false);
});
