import { expect, test } from "vitest";

import type { Dataset, FieldInfo, Row } from "#lib/data-types.ts";
import { fieldValueExists } from "#lib/query/values.ts";

const sticky: FieldInfo = { key: "sticky", group: "Movement", label: "Sticky", kind: "mixed", nullable: false };
const liquid: FieldInfo = { key: "liquid", group: "Behavior", label: "Liquid", kind: "boolean", nullable: false };
const id: FieldInfo = { key: "id", group: "Identity", label: "ID", kind: "string", nullable: false };
const name: FieldInfo = { key: "name", group: "Identity", label: "Name", kind: "string", nullable: false };

const rows: Row[] = [
  { id: "slime_block", name: "Slime Block", sticky: "partial", liquid: false },
  { id: "honey_block", name: "Honey Block", sticky: true, liquid: false },
  { id: "water", name: "Water", sticky: false, liquid: true },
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
  const data = dataset([sticky]);
  expect(fieldValueExists(data, sticky, "partial")).toBe(true);
  expect(fieldValueExists(data, sticky, true)).toBe(true);
  expect(fieldValueExists(data, sticky, false)).toBe(true);
  expect(fieldValueExists(data, sticky, "foo")).toBe(false);
  expect(fieldValueExists(data, sticky, "Partial")).toBe(true);
  // Exact numbers are thresholds, so range comparisons may target absent values.
  expect(fieldValueExists(data, sticky, 42)).toBe(true);
});

test("boolean fields accept both literals even when the data only holds one", () => {
  expect(fieldValueExists(dataset([liquid]), liquid, false)).toBe(true);
  expect(fieldValueExists(dataset([liquid]), liquid, true)).toBe(true);
});

test("ids match the dataset case-insensitively and names match too", () => {
  const data = dataset([id, name]);
  expect(fieldValueExists(data, id, "slime_block")).toBe(true);
  expect(fieldValueExists(data, id, "foo")).toBe(false);
  expect(fieldValueExists(data, name, "Slime Block")).toBe(true);
  expect(fieldValueExists(data, name, "slime block")).toBe(true);
  expect(fieldValueExists(data, name, "Foo")).toBe(false);
});
