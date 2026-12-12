import { expect, test } from "vitest";

import { arrayIconSet, valueIcon } from "#lib/value-icons.ts";

test("tool type values use iron tools", () => {
  expect(valueIcon("preferredToolType", "pickaxe")).toEqual({ set: "items", id: "iron_pickaxe" });
  expect(valueIcon("preferredToolType", "hoe")).toEqual({ set: "items", id: "iron_hoe" });
  expect(valueIcon("weaponType", "spear")).toEqual({ set: "items", id: "iron_spear" });
  expect(valueIcon("weaponType", "trident")).toEqual({ set: "items", id: "trident" });
});

test("tool tiers use the matching material item", () => {
  expect(valueIcon("requiredToolTier", "stone")).toEqual({ set: "items", id: "stone" });
  expect(valueIcon("requiredToolTier", "iron")).toEqual({ set: "items", id: "iron_ingot" });
  expect(valueIcon("requiredToolTier", "diamond")).toEqual({ set: "items", id: "diamond" });
  expect(valueIcon("requiredToolTier", "unknown")).toBeUndefined();
});

test("only the id arrays draw per-entry icons", () => {
  expect(arrayIconSet("repairItems")).toBe("items");
  expect(arrayIconSet("hazardImmunities")).toBe("blocks");
  expect(arrayIconSet("blockTags")).toBeUndefined();
  expect(valueIcon("soundType", "pickaxe")).toBeUndefined();
});
