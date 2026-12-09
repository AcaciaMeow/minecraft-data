import { expect, test } from "vitest";

import {
  buildConditionalRows,
  filterConditionalFields,
  filterConditionalValue,
  filterSelectedValues,
  groupConditionalRows,
} from "#lib/conditional.ts";

test("groups conditional rows that share a value", () => {
  const rows = buildConditionalRows({
    "age=0": "plant",
    "age=1": "plant",
    "age=2": "plant",
    "age=6": "color_yellow",
    "age=7": "color_yellow",
  });

  expect(groupConditionalRows(rows)).toEqual([
    { paths: [["age=0"], ["age=1"], ["age=2"]], value: "plant" },
    { paths: [["age=6"], ["age=7"]], value: "color_yellow" },
  ]);
});

test("keeps full condition paths when merging nested values", () => {
  const rows = buildConditionalRows({
    "waterlogged=true": { "type=bottom": "water", "type=top": "wood" },
    "waterlogged=false": "wood",
  });

  expect(groupConditionalRows(rows)).toEqual([
    { paths: [["waterlogged=true", "type=bottom"]], value: "water" },
    {
      paths: [["waterlogged=true", "type=top"], ["waterlogged=false"]],
      value: "wood",
    },
  ]);
});

test("an empty filter set leaves the row untouched", () => {
  const row = { id: "stone" };
  expect(filterSelectedValues(row, {})).toBe(row);
});

test("keeps only conditional branches matching active filters", () => {
  const row = {
    id: "candle",
    lightEmission: { "lit=true": 3, "lit=false": 0 },
    mapColor: { "waterlogged=true": { "type=bottom": "water" }, "waterlogged=false": "color_orange" },
    topFaceFull: true,
  };

  expect(filterSelectedValues(row, { lightEmission: new Set(["n:0"]) })).toEqual({
    id: "candle",
    lightEmission: { "lit=false": 0 },
    mapColor: row.mapColor,
    topFaceFull: true,
  });
  expect("lightEmission" in filterSelectedValues(row, { lightEmission: new Set(["n:99"]) })).toBe(false);
  expect(filterSelectedValues(row, { mapColor: new Set(["s:water"]) }).mapColor).toEqual({
    "waterlogged=true": { "type=bottom": "water" },
  });
});

test("keeps only conditional leaves accepted by a predicate", () => {
  expect(filterConditionalValue({ "lit=true": 3, "lit=false": 0 }, value => value === 0)).toEqual({ "lit=false": 0 });
  expect(filterConditionalValue({ "lit=true": 3 }, value => value === 0)).toBe(undefined);
});

test("filters conditional fields without touching scalar fields", () => {
  const row = {
    id: "piston_head",
    topFaceFull: { "facing=up": true, "facing=down": false },
    solid: true,
  };

  expect(
    filterConditionalFields(
      row,
      ["id", "topFaceFull", "solid"],
      (key, value) => key !== "topFaceFull" || value === true,
    ),
  ).toEqual({
    id: "piston_head",
    topFaceFull: { "facing=up": true },
    solid: true,
  });
});

test("a conditional range branch is kept by its interval key", () => {
  const row = {
    id: "test",
    health: { "size=1": [[4, 8]], "size=2": 8 },
  };
  expect(filterSelectedValues(row, { health: new Set(["r:4:8"]) }, new Set(["health"]))).toEqual({
    id: "test",
    health: { "size=1": [[4, 8]] },
  });
});
