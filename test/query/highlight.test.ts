import { expect, test } from "vitest";

import type { Dataset, FieldInfo, Row } from "#lib/data-types.ts";
import { tokenClass } from "#lib/query/highlight.ts";
import { buildFieldLookup } from "#lib/query/parse.ts";
import { SuggestionEngine } from "#lib/query/suggest.ts";
import { tokenize } from "#lib/query/tokenize.ts";

const fields: FieldInfo[] = [
  { key: "id", label: "ID", group: "Identity", kind: "string", nullable: false },
  { key: "soundType", label: "Sound type", group: "Interaction", kind: "string", nullable: false },
  { key: "blockTags", label: "Block tags", group: "Tools & tags", kind: "array", nullable: false },
  { key: "destroyTime", label: "Destroy time", group: "Physics", kind: "number", nullable: false },
  { key: "liquid", label: "Liquid", group: "Behaviour", kind: "boolean", nullable: false },
];

const rows: Row[] = [
  {
    id: "stone",
    soundType: "stone",
    blockTags: ["mineable/pickaxe"],
    destroyTime: 1.5,
    liquid: false,
  },
  { id: "planks", soundType: "wood", blockTags: ["mineable/axe"], destroyTime: 2, liquid: false },
];

const dataset: Dataset = {
  name: "blocks",
  version: "26.3",
  rows,
  fields,
  facets: new Map(),
  mapColors: {},
  emojis: {},
  tagBlocks: new Map(),
};

const engine = new SuggestionEngine(dataset);
const lookup = buildFieldLookup(fields);

function lastTokenClass(query: string): string {
  const tokens = tokenize(query);
  return tokenClass(tokens[tokens.length - 1]!, tokens, tokens.length - 1, lookup, engine);
}

test("existing values are highlighted and unknown ones are not", () => {
  expect(lastTokenClass("soundType = stone")).toBe("tok-value");
  expect(lastTokenClass("soundType = stonee")).toBe("tok-text");
  expect(lastTokenClass('soundType = "wood"')).toBe("tok-string");
  expect(lastTokenClass('soundType = "woody"')).toBe("tok-text");
});

test("substring matches and numeric thresholds need no exact value", () => {
  expect(lastTokenClass("soundType ~ woo")).toBe("tok-value");
  expect(lastTokenClass("destroyTime > 999")).toBe("tok-number");
});

test("list and support operands are checked too", () => {
  expect(lastTokenClass("blockTags IN [mineable/axe")).toBe("tok-value");
  expect(lastTokenClass("blockTags IN [mineable/hoe")).toBe("tok-text");
  expect(lastTokenClass("supportsAbove stone")).toBe("tok-value");
  expect(lastTokenClass("supportsAbove stonne")).toBe("tok-text");
  expect(lastTokenClass("id = stone")).toBe("tok-value");
  expect(lastTokenClass("id = stonne")).toBe("tok-text");
});

test("support terms have their own token class", () => {
  expect(lastTokenClass("supportsAbove")).toBe("tok-function");
  expect(lastTokenClass("canBePlacedAbove")).toBe("tok-function");
  expect(lastTokenClass("AND")).toBe("tok-keyword");
});
