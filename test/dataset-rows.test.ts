import { expect, test } from "vitest";

import type { FieldInfo, Row } from "#lib/data-types.ts";
import { memberFilterFor, resolveRows, type ResolveRowsInput } from "#lib/dataset-rows.ts";
import { buildFieldMap, compileFilters, type FilterState } from "#lib/filters.ts";
import { parseQuery } from "#lib/query/parse.ts";

const fields: FieldInfo[] = [
  { key: "name", label: "Name", group: "Identity", kind: "string", nullable: false },
  { key: "light", label: "Light", group: "Visual", kind: "mixed", nullable: false },
];
const fieldKeys = fields.map(field => field.key);

function ast(query: string) {
  const parsed = parseQuery(query, fields);
  expect(parsed.error, parsed.error?.message ?? "").toBe(null);
  return parsed.ast;
}

function resolve(overrides: Partial<ResolveRowsInput>): ReturnType<typeof resolveRows> {
  return resolveRows({
    rows: [],
    ast: null,
    filters: [],
    fieldKeys,
    context: {},
    filter: row => row,
    byId: new Map(),
    pruneStates: true,
    ...overrides,
  });
}

const lantern: Row = { id: "lantern", name: "Lantern", light: { "lit=true": 15, "lit=false": 0 } };
const stone: Row = { id: "stone", name: "Stone", light: 7 };

test("keeps every row while nothing is active", () => {
  const result = resolve({ rows: [lantern, stone] });

  expect(result.filteredRows).toEqual([lantern, stone]);
  expect(result.displayRows).toBe(result.filteredRows);
});

test("drops rows the query or column filters reject", () => {
  expect(resolve({ rows: [lantern, stone], ast: ast("light = 15") }).filteredRows).toEqual([lantern]);

  const filters: FilterState = { light: { type: "values", selected: ["n:7"] } };
  const compiled = compileFilters(filters, buildFieldMap(fields));
  expect(resolve({ rows: [lantern, stone], filters: compiled }).filteredRows).toEqual([stone]);
});

test("displays rows pruned to the conditional state matching the query", () => {
  const result = resolve({ rows: [lantern, stone], ast: ast("light = 0") });

  expect(result.filteredRows).toEqual([lantern]);
  expect(result.displayRows).toEqual([{ id: "lantern", name: "Lantern", light: { "lit=false": 0 } }]);
});

test("leaves branches untouched while pruning is off", () => {
  const result = resolve({ rows: [lantern, stone], ast: ast("light = 0"), pruneStates: false });

  expect(result.displayRows).toEqual([lantern]);
});

const lightFamily: Row = {
  id: ["lamp_a", "lamp_b"],
  rowKey: "family:lamp",
  name: "Lamp",
  light: { A: 15, B: 0 },
  family: {
    label: "Lamp",
    members: [
      { id: "lamp_a", name: "A" },
      { id: "lamp_b", name: "B" },
    ],
    variantFields: ["light"],
  },
};

test("keeps a family row only while a member matches", () => {
  const result = resolve({ rows: [lightFamily], ast: ast("light = 15") });

  expect(result.filteredRows).toEqual([lightFamily]);
  expect(result.displayRows[0]?.family?.members).toEqual([{ id: "lamp_a", name: "A" }]);
  expect(resolve({ rows: [lightFamily], ast: ast("light = 99") }).filteredRows).toEqual([]);
});

test("member filter keeps only the matching variants", () => {
  const memberFilter = memberFilterFor({
    grouped: true,
    filterMembers: true,
    ast: ast("light = 15"),
    filters: [],
    context: {},
    filter: row => row,
  });

  expect(memberFilter).toBeDefined();
  expect(memberFilter!(lightFamily, { id: "lamp_a", name: "A" })).toBe(true);
  expect(memberFilter!(lightFamily, { id: "lamp_b", name: "B" })).toBe(false);
});

const namedFamily: Row = {
  id: ["lamp_a", "lamp_b"],
  rowKey: "family:lamp",
  name: "Lamp",
  family: {
    label: "Lamp",
    members: [
      { id: "lamp_a", name: "Lamp A" },
      { id: "lamp_b", name: "Lamp B" },
    ],
    variantFields: ["light"],
  },
  light: { "Lamp A": 15, "Lamp B": 0 },
};

const namedFlat = new Map<string, Row>([
  ["lamp_a", { id: "lamp_a", name: "Lamp A", light: 15 }],
  ["lamp_b", { id: "lamp_b", name: "Lamp B", light: 0 }],
]);

test("a family label and its member names both match the name query", () => {
  expect(resolve({ rows: [namedFamily], ast: ast('name = "Lamp"'), byId: namedFlat }).filteredRows).toEqual([
    namedFamily,
  ]);
  expect(resolve({ rows: [namedFamily], ast: ast('name = "Lamp A"'), byId: namedFlat }).filteredRows).toEqual([
    namedFamily,
  ]);
});

test("a name filter still matches a family while a query is active", () => {
  const compiled = compileFilters({ name: { type: "values", selected: ["s:Lamp"] } }, buildFieldMap(fields));
  const result = resolve({ rows: [namedFamily], ast: ast("light = 15"), filters: compiled, byId: namedFlat });

  expect(result.filteredRows).toEqual([namedFamily]);
  expect(result.displayRows[0]?.family?.members).toEqual([{ id: "lamp_a", name: "Lamp A" }]);
});

test("the member filter accepts the displayed family label", () => {
  const compiled = compileFilters({ name: { type: "values", selected: ["s:Lamp"] } }, buildFieldMap(fields));
  const memberFilter = memberFilterFor({
    grouped: true,
    filterMembers: true,
    ast: ast("light = 15"),
    filters: compiled,
    context: {},
    filter: row => row,
  });

  expect(memberFilter!(namedFamily, { id: "lamp_a", name: "Lamp A" })).toBe(true);
  expect(memberFilter!(namedFamily, { id: "lamp_b", name: "Lamp B" })).toBe(false);
});

test("no member filter while nothing is hidden", () => {
  const base = {
    grouped: true,
    filterMembers: true,
    ast: null,
    filters: [],
    context: {},
    filter: (row: Row) => row,
  };

  expect(memberFilterFor(base)).toBeUndefined();
  expect(memberFilterFor({ ...base, filterMembers: false, ast: ast("light = 15") })).toBeUndefined();
  expect(memberFilterFor({ ...base, grouped: false, ast: ast("light = 15") })).toBeUndefined();
});
