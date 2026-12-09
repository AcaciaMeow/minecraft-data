import { expect, test } from "vitest";

import type { Row } from "#lib/data-types.ts";
import { stateMatchedRow } from "#lib/query/conditional-state.ts";
import { parseQuery } from "#lib/query/parse.ts";
import type { QueryField } from "#lib/query/types.ts";

const fields: QueryField[] = [
  { key: "topFaceFull", kind: "mixed", nullable: false },
  { key: "conductsRedstone", kind: "mixed", nullable: false },
  { key: "solid", kind: "mixed", nullable: false },
  { key: "collisionTop", kind: "mixed", nullable: false },
  { key: "sideFaceCollision", kind: "mixed", nullable: false },
];
const keys = fields.map(field => field.key);

function match(row: Row, query: string): Row | null {
  const parsed = parseQuery(query, fields);
  expect(parsed.error, parsed.error?.message ?? "").toBe(null);
  return stateMatchedRow(row, keys, parsed.ast!);
}

test("requires one shared state to satisfy every condition", () => {
  const row: Row = {
    id: "test",
    topFaceFull: { "facing=up": true, "facing=down": false },
    conductsRedstone: { "facing=up": false, "facing=down": true },
    solid: { "facing=up": true, "facing=down": true },
  };

  expect(match(row, "topFaceFull = true AND conductsRedstone = true")).toBe(null);
});

test("keeps only the branches from the matching state", () => {
  const row: Row = {
    id: "test",
    topFaceFull: { "facing=up": true, "facing=down": false },
    conductsRedstone: { "facing=up": true, "facing=down": false },
    solid: { "facing=up": true, "facing=down": false },
  };

  expect(match(row, "topFaceFull = true AND conductsRedstone = true")).toEqual({
    id: "test",
    topFaceFull: { "facing=up": true },
    conductsRedstone: { "facing=up": true },
    solid: { "facing=up": true },
  });
});

test("keeps compatible branches of fields the query does not mention", () => {
  const row: Row = {
    id: "test",
    topFaceFull: { "facing=up": true, "facing=down": false },
    solid: { "layers=1": true, "layers=2": false },
  };

  expect(match(row, "topFaceFull = true")).toEqual({
    id: "test",
    topFaceFull: { "facing=up": true },
    solid: { "layers=1": true, "layers=2": false },
  });
});

test("resolves nested condition paths", () => {
  const row: Row = {
    id: "test",
    topFaceFull: {
      "facing=up": true,
      "facing=down": { "short=false": false, "short=true": true },
    },
  };

  expect(match(row, "topFaceFull = true")).toEqual({
    id: "test",
    topFaceFull: {
      "facing=up": true,
      "facing=down": { "short=true": true },
    },
  });
});

test("treats collapsed sideways and horizontal axes as compatible", () => {
  const row: Row = {
    id: "shulker_box",
    topFaceFull: true,
    collisionTop: { "facing=up": 16, "facing=down": 16, "facing=sideways": 16 },
    sideFaceCollision: {
      "facing=north": true,
      "facing=south": true,
      "facing=east": true,
      "facing=west": true,
    },
  };

  expect(match(row, "topFaceFull = true")).toEqual({
    id: "shulker_box",
    topFaceFull: true,
    collisionTop: { "facing=sideways": 16 },
    sideFaceCollision: {
      "facing=north": true,
      "facing=south": true,
      "facing=east": true,
      "facing=west": true,
    },
  });
});

test("evaluates rows without conditional fields normally", () => {
  const row: Row = { id: "stone", topFaceFull: true };

  expect(match(row, "topFaceFull = true")).toBe(row);
  expect(match(row, "topFaceFull = false")).toBe(null);
});

test("reuses cached states across queries on the same row", () => {
  const row: Row = {
    id: "test",
    topFaceFull: { "facing=up": true, "facing=down": false },
    conductsRedstone: { "facing=up": true, "facing=down": false },
  };

  expect(match(row, "topFaceFull = true")).toEqual({
    id: "test",
    topFaceFull: { "facing=up": true },
    conductsRedstone: { "facing=up": true },
  });
  expect(match(row, "topFaceFull = false")).toEqual({
    id: "test",
    topFaceFull: { "facing=down": false },
    conductsRedstone: { "facing=down": false },
  });
});

test("a different key list rebuilds the cached states", () => {
  const row: Row = {
    id: "test",
    topFaceFull: { "facing=up": true, "facing=down": false },
    conductsRedstone: { "facing=up": false, "facing=down": true },
  };

  expect(match(row, "topFaceFull = true AND conductsRedstone = true")).toBe(null);
  const parsed = parseQuery("topFaceFull = true", fields);
  expect(parsed.error, parsed.error?.message ?? "").toBe(null);
  expect(stateMatchedRow(row, ["topFaceFull"], parsed.ast!)?.topFaceFull).toEqual({ "facing=up": true });
});
