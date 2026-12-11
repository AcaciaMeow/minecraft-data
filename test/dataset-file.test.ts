import { expect, test } from "vitest";

import type { ManifestVersion } from "#lib/dataset.ts";
import {
  buildDatasetFile,
  pickLatest,
  resolveVersionInput,
  sortVersions,
  staleSnapshots,
  type MinecraftVersionManifest,
} from "#scripts/dataset-file.ts";

const rows = [
  {
    id: "stone",
    name: "Stone",
    destroyTime: 1.5,
    liquid: false,
    blockTags: ["mineable/pickaxe"],
    mapColor: "stone",
    lightEmission: 0,
    preferredTool: "pickaxe",
  },
  {
    id: "glowstone",
    name: "Glowstone",
    destroyTime: 0.3,
    liquid: false,
    blockTags: ["mineable/pickaxe", "light"],
    mapColor: { "waterlogged=false": "color_yellow", "waterlogged=true": { "type=bottom": "water" } },
    lightEmission: { "lit=true": 15, "lit=false": 0 },
  },
];

const versionManifest: MinecraftVersionManifest = {
  latest: { release: "26.3", snapshot: "26.4-snapshot-8" },
  versions: [
    { id: "26.4-snapshot-8", type: "snapshot" },
    { id: "26.3", type: "release" },
    { id: "26.4-rc1", type: "snapshot" },
    { id: "26.2", type: "release" },
  ],
};

test("dataset file keeps rows and infers field descriptors", () => {
  const result = buildDatasetFile(
    rows,
    ["id", "name", "destroyTime", "liquid", "blockTags", "mapColor", "lightEmission", "preferredTool"],
    {
      version: "26.3",
      mapColors: { stone: "#707070", color_yellow: "#e5e533", water: "#4040ff" },
      properties: {
        destroyTime: { name: "Destroy time", unit: "seconds" },
      },
    },
  );

  expect(result.fields.length).toBe(8);
  expect(result.fields.find(field => field.key === "destroyTime")?.label).toBe("Destroy time");
  expect(result.fields.find(field => field.key === "destroyTime")?.unit).toBe("seconds");
  expect(result.fields.find(field => field.key === "preferredTool")?.nullable).toBe(true);
  expect(result.fields.find(field => field.key === "destroyTime")?.kind).toBe("number");
  expect(result.fields.find(field => field.key === "lightEmission")?.kind).toBe("mixed");
  expect(result.fields.find(field => field.key === "blockTags")?.kind).toBe("array");
  expect(result.fields.find(field => field.key === "mapColor")?.kind).toBe("mixed");

  const parsed = structuredClone(result);
  expect(parsed.version).toBe("26.3");
  expect(parsed.rows.length).toBe(2);
  expect(parsed.rows[0]!.id).toBe("stone");
  expect(parsed.rows[0]!.destroyTime).toBe(1.5);
  expect(parsed.rows[0]!.blockTags).toEqual(["mineable/pickaxe"]);
  expect(parsed.rows[1]!.lightEmission).toEqual({ "lit=true": 15, "lit=false": 0 });
  expect(parsed.rows[1]!.mapColor).toEqual({
    "waterlogged=false": "color_yellow",
    "waterlogged=true": { "type=bottom": "water" },
  });
  expect(parsed.rows[1]!.preferredTool).toBe(undefined);
  expect(parsed.mapColors).toEqual({ stone: "#707070", color_yellow: "#e5e533", water: "#4040ff" });
});

test("the default version is the newest stored release", () => {
  const versions: ManifestVersion[] = [
    { id: "26.2", type: "release", released: "2025-11-05T10:00:00+00:00", datasets: {} },
    { id: "26.4-snapshot-8", type: "snapshot", released: "2026-03-24T10:00:00+00:00", datasets: {} },
    { id: "26.3", type: "release", released: "2026-01-13T10:00:00+00:00", datasets: {} },
    { id: "custom", datasets: {} },
  ];

  expect(pickLatest(versions)).toBe("26.3");
  expect(pickLatest([versions[1]!])).toBe("26.4-snapshot-8");
  expect(pickLatest([])).toBe(undefined);
  expect(sortVersions(versions).map(version => version.id)).toEqual(["26.4-snapshot-8", "26.3", "26.2", "custom"]);
});

test("version input resolves against Mojang's list", () => {
  expect(resolveVersionInput("26.2", versionManifest)).toBe("26.2");
  expect(resolveVersionInput("latest", versionManifest)).toBe("26.3");
  expect(resolveVersionInput("release", versionManifest)).toBe("26.3");
  expect(resolveVersionInput("snapshot", versionManifest)).toBe("26.4-snapshot-8");
  expect(resolveVersionInput("26.9", versionManifest)).toBe(undefined);
});

test("only one snapshot survives a build", () => {
  const versions: ManifestVersion[] = [
    { id: "26.4-snapshot-9", type: "snapshot", datasets: {} },
    { id: "26.4-snapshot-8", type: "snapshot", datasets: {} },
    { id: "26.3", type: "release", datasets: {} },
    { id: "custom", datasets: {} },
  ];

  expect(staleSnapshots(versions, "26.4-snapshot-9")).toEqual([versions[1]]);
  expect(staleSnapshots(versions, "26.3")).toEqual([versions[0], versions[1]]);
  expect(staleSnapshots([], "26.4-snapshot-9")).toEqual([]);
});

test("declared kinds and conditional flags come from the extractor metadata", () => {
  const result = buildDatasetFile(
    [
      { id: "stone", name: "Stone", fullCube: true, lightEmission: 0 },
      {
        id: "lamp",
        name: "Lamp",
        fullCube: { "lit=true": true, "lit=false": false },
        lightEmission: { "lit=true": 15, "lit=false": 0 },
      },
      { id: "slime_block", name: "Slime Block", sticky: "partial" },
    ],
    ["id", "name", "fullCube", "lightEmission", "sticky"],
    {
      version: "test",
      properties: {
        fullCube: { name: "Full cube", kind: "boolean", conditional: true },
        lightEmission: { name: "Light emission", kind: "number", conditional: true },
        sticky: { name: "Sticky", kind: "boolean", conditional: true, literals: ["partial"] },
      },
    },
  );

  expect(result.fields.find(field => field.key === "fullCube")).toMatchObject({
    kind: "boolean",
    conditional: true,
  });
  expect(result.fields.find(field => field.key === "lightEmission")).toMatchObject({
    kind: "number",
    conditional: true,
  });
  expect(result.fields.find(field => field.key === "sticky")).toMatchObject({
    kind: "boolean",
    literals: ["partial"],
  });
});

test("range properties are stored as numeric fields with the range flag", () => {
  const result = buildDatasetFile(
    [
      { id: "horse", name: "Horse", health: [[15, 30]] },
      { id: "allay", name: "Allay", health: 20 },
    ],
    ["id", "name", "health"],
    { version: "test", properties: { health: { name: "Health", range: true } } },
  );
  const health = result.fields.find(field => field.key === "health");
  expect(health?.kind).toBe("number");
  expect(health?.range).toBe(true);
});
