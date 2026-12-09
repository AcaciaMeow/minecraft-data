import { expect, test } from "vitest";

import type { FieldInfo, Row } from "#lib/data-types.ts";
import { groupRowSpans, layoutFamilyRow, pathRowSpans } from "#lib/family-layout.ts";

const fields: FieldInfo[] = [
  { key: "mapColor", label: "Map color", group: "Other", kind: "mixed", nullable: false },
  { key: "soundType", label: "Sound type", group: "Other", kind: "string", nullable: false },
  { key: "friction", label: "Friction", group: "Other", kind: "number", nullable: false },
];

const row: Row = {
  id: ["a_stairs", "b_stairs"],
  rowKey: "family:stairs",
  name: "Stairs",
  family: {
    label: "Stairs",
    members: [
      { id: "a_stairs", name: "A Stairs" },
      { id: "b_stairs", name: "B Stairs" },
    ],
    variantFields: ["mapColor", "soundType"],
  },
  mapColor: {
    "A Stairs": { "waterlogged=true": "water", "waterlogged=false": "wood" },
    "B Stairs": { "waterlogged=false": "stone" },
  },
  soundType: { "A Stairs": "wood", "B Stairs": "stone" },
  friction: 0.6,
};

test("lays out each variant as a block as tall as its tallest property", () => {
  const layout = layoutFamilyRow(row, fields, {});
  if (!layout) expect.unreachable();

  expect(layout.totalRows).toBe(3);
  expect(layout.blocks).toEqual([
    { member: { id: "a_stairs", name: "A Stairs" }, start: 0, span: 2 },
    { member: { id: "b_stairs", name: "B Stairs" }, start: 2, span: 1 },
  ]);

  const mapColor = layout.fields.get("mapColor");
  expect(mapColor?.stateDepth).toBe(1);
  expect(mapColor?.groups.get("A Stairs")).toEqual([
    { paths: [["waterlogged=true"]], value: "water" },
    { paths: [["waterlogged=false"]], value: "wood" },
  ]);
  expect(mapColor?.groups.get("B Stairs")).toEqual([{ paths: [["waterlogged=false"]], value: "stone" }]);

  const soundType = layout.fields.get("soundType");
  expect(soundType?.stateDepth).toBe(0);
  expect(soundType?.groups.get("A Stairs")).toEqual([{ paths: [], value: "wood" }]);

  const friction = layout.fields.get("friction");
  expect(friction?.stateDepth).toBe(0);
  expect(friction?.groups.get("A Stairs")).toEqual([{ paths: [], value: 0.6 }]);
});

test("repeated conditional values keep one row per condition path", () => {
  const mapColor: FieldInfo = { key: "mapColor", label: "Map color", group: "Other", kind: "mixed", nullable: false };
  const slab: Row = {
    id: ["birch_slab"],
    rowKey: "family:slab",
    name: "Slabs",
    family: {
      label: "Slabs",
      members: [{ id: "birch_slab", name: "Birch Slab" }],
      variantFields: ["mapColor"],
    },
    mapColor: {
      "Birch Slab": {
        "waterlogged=true": { "type=bottom": "water", "type=top": "sand" },
        "waterlogged=false": "sand",
      },
    },
  };

  const layout = layoutFamilyRow(slab, [mapColor], {});
  if (!layout) expect.unreachable();

  expect(layout.totalRows).toBe(3);
  expect(layout.blocks).toEqual([{ member: { id: "birch_slab", name: "Birch Slab" }, start: 0, span: 3 }]);
  expect(layout.fields.get("mapColor")?.groups.get("Birch Slab")).toEqual([
    { paths: [["waterlogged=true", "type=bottom"]], value: "water" },
    {
      paths: [["waterlogged=true", "type=top"], ["waterlogged=false"]],
      value: "sand",
    },
  ]);
});

test("state depth counts conditions per path, not the paths sharing a value", () => {
  const mapColor: FieldInfo = { key: "mapColor", label: "Map color", group: "Other", kind: "mixed", nullable: false };
  const slab: Row = {
    id: ["birch_slab"],
    rowKey: "family:slab",
    name: "Slabs",
    family: {
      label: "Slabs",
      members: [{ id: "birch_slab", name: "Birch Slab" }],
      variantFields: ["mapColor"],
    },
    mapColor: {
      "Birch Slab": {
        "waterlogged=true": { "type=bottom": "water", "type=top": "water", "type=double": "water" },
        "waterlogged=false": "sand",
      },
    },
  };

  const layout = layoutFamilyRow(slab, [mapColor], {});
  if (!layout) expect.unreachable();

  expect(layout.fields.get("mapColor")?.stateDepth).toBe(2);
  expect(layout.fields.get("mapColor")?.groups.get("Birch Slab")).toEqual([
    {
      paths: [
        ["waterlogged=true", "type=bottom"],
        ["waterlogged=true", "type=top"],
        ["waterlogged=true", "type=double"],
      ],
      value: "water",
    },
    { paths: [["waterlogged=false"]], value: "sand" },
  ]);
});

test("stretches groups to fill the block without splitting a path", () => {
  expect(
    groupRowSpans(
      [
        { paths: [["type=bottom"]], value: "water" },
        {
          paths: [["type=top"], ["type=double"]],
          value: "sand",
        },
      ],
      4,
    ),
  ).toEqual([1, 3]);

  expect(
    groupRowSpans(
      [
        { paths: [["waterlogged=true"]], value: "water" },
        { paths: [["waterlogged=false"]], value: "color_gray" },
      ],
      10,
    ),
  ).toEqual([5, 5]);
});

test("compression keeps groups and paths at their natural height", () => {
  const groups = [
    { paths: [["type=bottom"]], value: "water" },
    { paths: [["type=top"], ["type=double"]], value: "sand" },
  ];

  expect(groupRowSpans(groups, 10, true)).toEqual([1, 2]);
  expect(pathRowSpans(10, 2, true)).toEqual([1, 1]);
  expect(pathRowSpans(10, 2)).toEqual([5, 5]);
});

test("member filters remove non-matching variants", () => {
  const layout = layoutFamilyRow(row, fields, {}, member => member.name === "B Stairs");
  if (!layout) expect.unreachable();

  expect(layout.totalRows).toBe(1);
  expect(layout.filtered).toBe(true);
  expect(layout.blocks).toEqual([{ member: { id: "b_stairs", name: "B Stairs" }, start: 0, span: 1 }]);
  expect(layout.fields.get("mapColor")?.groups.has("A Stairs")).toBe(false);
  expect(layout.fields.get("mapColor")?.groups.get("B Stairs")).toEqual([
    { paths: [["waterlogged=false"]], value: "stone" },
  ]);
});

test("a filtered family with only the name column stays one row tall", () => {
  const nameOnly: FieldInfo[] = [{ key: "name", label: "Name", group: "Identity", kind: "string", nullable: false }];
  const layout = layoutFamilyRow(row, nameOnly, {}, member => member.name === "A Stairs");
  if (!layout) expect.unreachable();

  expect(layout.totalRows).toBe(1);
  expect(layout.blocks).toEqual([{ member: row.family!.members[0]!, start: 0, span: 1 }]);
});

test("a rebuilt family stays marked as filtered", () => {
  const partial: Row = {
    ...row,
    family: { ...row.family!, members: [row.family!.members[0]!], filtered: true },
  };

  const layout = layoutFamilyRow(partial, fields, {});
  if (!layout) expect.unreachable();

  expect(layout.filtered).toBe(true);
});

test("hidden conditional values collapse the affected variant rows", () => {
  const layout = layoutFamilyRow(row, fields, { mapColor: new Set(["s:water"]) });
  if (!layout) expect.unreachable();

  expect(layout.totalRows).toBe(2);
  expect(layout.fields.get("mapColor")?.groups.get("A Stairs")).toEqual([
    { paths: [["waterlogged=true"]], value: "water" },
  ]);
  expect(layout.fields.get("mapColor")?.groups.get("B Stairs")).toEqual([{ paths: [], value: undefined }]);
});

test("members with identical visible values share one block", () => {
  const soundType: FieldInfo = {
    key: "soundType",
    label: "Sound type",
    group: "Other",
    kind: "string",
    nullable: false,
  };
  const shared: Row = {
    id: ["a_shulker", "b_shulker", "c_shulker"],
    rowKey: "family:box",
    name: "Shulker Boxes",
    family: {
      label: "Shulker Boxes",
      members: [
        { id: "a_shulker", name: "A Shulker" },
        { id: "b_shulker", name: "B Shulker" },
        { id: "c_shulker", name: "C Shulker" },
      ],
      variantFields: ["soundType"],
    },
    soundType: { "A Shulker": "stone", "B Shulker": "stone", "C Shulker": "stone" },
  };

  const layout = layoutFamilyRow(shared, [soundType], {});
  if (!layout) expect.unreachable();

  expect(layout.totalRows).toBe(1);
  expect(layout.blocks).toEqual([{ member: { id: "a_shulker", name: "A Shulker" }, start: 0, span: 1 }]);
});

test("members sharing values keep a block each when their names are shown", () => {
  const soundType: FieldInfo = {
    key: "soundType",
    label: "Sound type",
    group: "Other",
    kind: "string",
    nullable: false,
  };
  const mixed: Row = {
    id: ["a_shulker", "b_shulker", "c_shulker"],
    rowKey: "family:box",
    name: "Shulker Boxes",
    family: {
      label: "Shulker Boxes",
      members: [
        { id: "a_shulker", name: "A Shulker" },
        { id: "b_shulker", name: "B Shulker" },
        { id: "c_shulker", name: "C Shulker" },
      ],
      variantFields: ["soundType"],
    },
    soundType: { "A Shulker": "stone", "B Shulker": "wood", "C Shulker": "stone" },
  };

  const layout = layoutFamilyRow(mixed, [soundType], {});
  if (!layout) expect.unreachable();

  expect(layout.totalRows).toBe(3);
  expect(layout.blocks.map(block => block.member.name)).toEqual(["A Shulker", "B Shulker", "C Shulker"]);
});

test("the id column forces one row per member even when every visible value is shared", () => {
  const bannerFields: FieldInfo[] = [
    { key: "id", label: "ID", group: "Identity", kind: "string", nullable: false },
    { key: "mapColor", label: "Map color", group: "Other", kind: "mixed", nullable: false },
  ];
  const banners: Row = {
    id: ["black_banner", "blue_banner"],
    rowKey: "family:banners",
    name: "Banners",
    family: {
      label: "Banners",
      members: [
        { id: "black_banner", name: "Black Banner" },
        { id: "blue_banner", name: "Blue Banner" },
      ],
      variantFields: ["mapColor"],
    },
    mapColor: "wood",
  };

  const layout = layoutFamilyRow(banners, bannerFields, {});
  if (!layout) expect.unreachable();

  expect(layout.totalRows).toBe(2);
  expect(layout.blocks.map(block => block.member.id)).toEqual(["black_banner", "blue_banner"]);
});
