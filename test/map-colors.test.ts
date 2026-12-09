import { expect, test } from "vitest";

import { lookupMapColor } from "#lib/map-colors.ts";

const palette = {
  none: "transparent",
  snow: "#ffffff",
  color_light_green: "#7fcc19",
  color_black: "#191919",
  color_blue: "#334cb2",
};

test("a palette key that matches the value wins", () => {
  expect(lookupMapColor(palette, "none")).toBe("transparent");
});

test("a bare dye name falls back to its color_ palette key", () => {
  expect(lookupMapColor(palette, "black")).toBe("#191919");
  expect(lookupMapColor(palette, "blue")).toBe("#334cb2");
});

test("dyes without a COLOR_ field use their own palette entry", () => {
  expect(lookupMapColor(palette, "white")).toBe("#ffffff");
  expect(lookupMapColor(palette, "lime")).toBe("#7fcc19");
});

test("an unknown name has no color", () => {
  expect(lookupMapColor(palette, "missing")).toBeUndefined();
});
