import { expect, test } from "vitest";

import type { Dataset, Facet, FieldInfo, Row } from "#lib/data-types.ts";
import { buildSearchHelpText } from "#lib/query/help.ts";

const fields: FieldInfo[] = [
  { key: "name", label: "Name", group: "Identity", kind: "string", nullable: false },
  {
    key: "destroyTime",
    label: "Destroy time",
    group: "Physics",
    kind: "number",
    nullable: false,
    description: "Hardness in seconds; -1 means unbreakable.",
    aliases: ["hardness", "breakTime"],
  },
  {
    key: "liquid",
    label: "Liquid",
    group: "Physics",
    kind: "boolean",
    nullable: false,
    description: "Whether the block is a liquid.",
  },
  {
    key: "soundType",
    label: "Sound type",
    group: "Interaction",
    kind: "string",
    nullable: true,
    description: "Sound group used for placing, breaking and walking.",
  },
  {
    key: "blockTags",
    label: "Block tags",
    group: "Tools & tags",
    kind: "array",
    nullable: false,
    description: "Block tags the block belongs to.",
  },
  {
    key: "placementConditions",
    label: "Placement conditions",
    group: "Placement",
    kind: "object",
    nullable: true,
    description: "ANDed clauses of ORed neighbour terms.",
  },
];

const rows: Row[] = [{ id: "stone", name: "Stone" }];

const tags: Facet = {
  values: [
    { key: "s:mineable/axe", value: "mineable/axe", label: "mineable/axe", count: 12 },
    { key: "s:needs diamond tool", value: "needs diamond tool", label: "needs diamond tool", count: 11 },
    ...Array.from({ length: 10 }, (_, index) => ({
      key: `s:tag-${index}`,
      value: `tag-${index}`,
      label: `tag-${index}`,
      count: 10 - index,
    })),
  ],
};

const facets = new Map<string, Facet>([
  ["name", { values: [{ key: "s:stone", value: "stone", label: "stone", count: 1 }] }],
  [
    "destroyTime",
    { values: [0, 1, 2, 3].map(value => ({ key: `n:${value}`, value, label: String(value), count: 1 })) },
  ],
  [
    "soundType",
    {
      values: [
        { key: "s:wood", value: "wood", label: "wood", count: 5 },
        { key: "s:stone", value: "stone", label: "stone", count: 3 },
        { key: "s:gravel", value: "gravel", label: "gravel", count: 1 },
      ],
    },
  ],
  ["blockTags", tags],
]);

const dataset: Dataset = {
  name: "blocks",
  version: "26.3",
  rows,
  fields,
  facets,
  mapColors: {},
  emojis: {},
  tagBlocks: new Map(),
};

test("builds a complete Markdown reference for an LLM", () => {
  const text = buildSearchHelpText(dataset, ["destroyTime > 1 AND NOT liquid", "supportsAbove torch"]);

  expect(text).toContain("# Minecraft Data query syntax: Blocks · Minecraft 26.3");
  expect(text).toContain("A query is one or more comparisons combined with `AND`, `OR`, `NOT` and parentheses.");
  expect(text).not.toContain("case-insensitive");
  expect(text).toContain("`~` means contains");
  expect(text).toContain("## Operators");
  expect(text).toContain("`IN [ ... ]` matches any listed value");
  expect(text).toContain("## Block support");
  expect(text).toContain("canBePlacedBelow <block>");
  expect(text).toContain("## Examples");
  expect(text).toContain("- `supportsAbove torch`");
  expect(text).toContain("### Physics");
  expect(text).toContain(
    "- **destroyTime** (number; aliases: hardness, breakTime): Hardness in seconds; -1 means unbreakable.",
  );
});

test("lists common values in query syntax and skips thresholds, booleans and identity", () => {
  const text = buildSearchHelpText(dataset, []);

  expect(text).toContain("Common values: wood, stone, gravel");
  expect(text).toContain('Common values: mineable/axe, "needs diamond tool", tag-0');
  expect(text).toContain("and 2 more");
  expect(text).not.toContain("Common values: 0, 1, 2, 3");
  expect(text).not.toContain("Common values: true");
  expect(text.split("\n").find(line => line.startsWith("- **name**"))).not.toContain("Common values");
});

test("leaves out block support for datasets without placement conditions", () => {
  const items: Dataset = {
    ...dataset,
    name: "items",
    fields: fields.filter(field => field.key !== "placementConditions"),
  };

  expect(buildSearchHelpText(items, [])).not.toContain("## Block support");
});
