import type { PlacementTerm } from "minecraft-data-extractor";
import { expect, test } from "vitest";

import { facetLeaves } from "#lib/facets.ts";
import { parseClauses, placementLines, placementTermLabels, termText, termView } from "#lib/placement.ts";

function term(relation: PlacementTerm["relation"] | null, predicate: string, negated = false): PlacementTerm {
  return {
    ...(relation ? { relation } : {}),
    predicate,
    ...(negated ? { negated: true } : {}),
  };
}

test("decodes relations and face predicates", () => {
  expect(parseClauses([[term("below", "topFaceCenter")]])).toEqual([
    { terms: [{ relation: "below", kind: "face", label: "top face, center", negated: false }] },
  ]);
  expect(termText(termView(term("attached", "full")))).toBe("attached full");
  expect(termText(termView(term(null, "light>=8")))).toBe("light ≥ 8");
});

test("decodes tags, fluid tags and blocks as monospaced ids", () => {
  const tag = termView(term("below", "tag=supports_vegetation"));
  expect(tag).toMatchObject({ kind: "tag", prefix: "tag", code: "#supports_vegetation" });
  expect(termText(tag)).toBe("below tag #supports_vegetation");

  const fluid = termView(term("sides", "fluidTag=supports_sugar_cane_adjacently"));
  expect(fluid).toMatchObject({ kind: "fluidTag", prefix: "fluid tag", code: "#supports_sugar_cane_adjacently" });

  const block = termView(term("below", "block=hopper"));
  expect(block).toMatchObject({ kind: "block", prefix: "block", code: "hopper" });
});

test("carries negation from the flag or an old-style not predicate", () => {
  expect(termView(term("above", "liquid", true))).toMatchObject({ label: "liquid", negated: true });
  expect(termView(term("below", "notAir"))).toMatchObject({ label: "air", negated: true });
  expect(termView(term("below", "notTag=cannot_support_seagrass"))).toMatchObject({
    label: "tag #cannot_support_seagrass",
    negated: true,
  });
});

test("humanizes comparisons and unknown predicates", () => {
  expect(termView(term(null, "igniteOdds>0")).label).toBe("ignite odds > 0");
  expect(termView(term("below", "customFaceRule")).label).toBe("custom face rule");
});

test("reads clauses from a condition map and measures rendered lines", () => {
  const value = {
    "hanging=false": [[term("below", "tag=supports_mangrove_propagule")]],
    "hanging=true": [[term("above", "tag=supports_hanging_mangrove_propagule")]],
  };
  expect(placementTermLabels(value)).toEqual([
    "below tag #supports_mangrove_propagule",
    "above tag #supports_hanging_mangrove_propagule",
  ]);

  const lines = placementLines([
    [term("below", "self"), term("below", "tag=supports_sugar_cane")],
    [
      term("below", "self"),
      term("sides", "fluidTag=supports_sugar_cane_adjacently"),
      term("sides", "tag=supports_sugar_cane_adjacently"),
    ],
  ]);
  expect(lines[0]!.text).toBe("below self or below tag #supports_sugar_cane");
  expect(lines[1]!.text).toContain("sides fluid tag #supports_sugar_cane_adjacently");
  expect(lines[0]!.extra).toBeGreaterThan(0);
});

test("empty conditions render nothing", () => {
  expect(parseClauses([])).toEqual([]);
  expect(placementLines([])).toEqual([]);
  expect(placementTermLabels([])).toEqual([]);
});

test("facets hold one value per term", () => {
  const value = [[term("below", "tag=supports_vegetation"), term("below", "air", true)]];
  expect(facetLeaves(value, false, "placementConditions")).toEqual(["below tag #supports_vegetation", "not below air"]);
  expect(facetLeaves(null, false, "placementConditions")).toEqual([null]);
});
