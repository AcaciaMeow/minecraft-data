import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { readTableMetrics, TABLE_METRIC_LENGTH_TOKENS, TABLE_METRIC_TOKENS } from "#lib/table-metrics.ts";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");

const declarations = new Map<string, string>();
for (const match of css.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) {
  declarations.set(match[1]!, match[2]!.trim());
}

const fromCss = { getPropertyValue: (name: string) => declarations.get(name) ?? "" };

test("every token read by JavaScript is declared in tokens.css", () => {
  for (const name of TABLE_METRIC_TOKENS) {
    expect(declarations.has(name), `${name} is missing from tokens.css`).toBe(true);
  }
});

test("numeric tokens stay plain lengths that parseFloat can read", () => {
  for (const name of TABLE_METRIC_LENGTH_TOKENS) {
    const value = declarations.get(name) ?? "";
    expect(value, `${name} must be a plain length, not a calc() or var()`).toMatch(/^\d*\.?\d+(px|ch)$/);
  }
});

test("the real tokens produce usable metrics", () => {
  const metrics = readTableMetrics(fromCss);
  expect(metrics.fontFamily).toContain("IBM Plex Sans");
  for (const [name, value] of Object.entries(metrics)) {
    if (typeof value === "number") expect(Number.isFinite(value) && value > 0, name).toBe(true);
  }
});

test("header overhead is the sum of its parts", () => {
  const values: Record<string, string> = {
    "--table-font-size": "12.5px",
    "--font-sans": "sans-serif",
    "--row-height": "33px",
    "--cell-pad-x": "10px",
    "--cell-border": "1px",
    "--subcell-pad-x": "8px",
    "--subcell-border": "1px",
    "--bool-min-width": "34px",
    "--bool-pad-x": "6px",
    "--map-dot-size": "9px",
    "--family-icon-size": "16px",
    "--family-icon-gap": "4px",
    "--block-emoji-size": "16px",
    "--th-pad-start": "1px",
    "--th-pad-end": "2px",
    "--th-gap": "3px",
    "--th-sort-gap": "4px",
    "--sort-icon-size": "5px",
    "--filter-trigger-size": "6px",
  };
  const metrics = readTableMetrics({ getPropertyValue: name => values[name] ?? "" });
  expect(metrics.headerOverhead).toBe(21);
  expect(metrics.familyIcon).toBe(20);
  expect(metrics.blockEmoji).toBe(20);
});

test("a missing token fails loudly instead of measuring zero", () => {
  const style = { getPropertyValue: (name: string) => (name === "--font-sans" ? "sans-serif" : "") };
  expect(() => readTableMetrics(style)).toThrow(/--table-font-size/);
});
