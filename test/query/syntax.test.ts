import { expect, test } from "vitest";

import { parseQuery } from "#lib/query/parse.ts";
import {
  fieldBeforeList,
  formatQueryValue,
  isExpressionStart,
  isKeywordToken,
  isLiteralWord,
  literalValue,
  MAX_QUERY_LENGTH,
} from "#lib/query/syntax.ts";
import { tokenize } from "#lib/query/tokenize.ts";
import type { QueryField } from "#lib/query/types.ts";

const fields: QueryField[] = [
  { key: "name", kind: "string", nullable: false },
  { key: "liquid", kind: "boolean", nullable: false },
];

test("keywords are case-insensitive and literals keep their type", () => {
  expect(isKeywordToken({ type: "ident", value: "and", start: 0, end: 3 }, "AND")).toBe(true);
  expect(isLiteralWord("NULL")).toBe(true);
  expect(literalValue("true")).toBe(true);
  expect(literalValue("false")).toBe(false);
  expect(literalValue("null")).toBe(null);
  expect(literalValue("stone")).toBe(undefined);
  expect(isLiteralWord("constructor")).toBe(false);
  expect(literalValue("constructor")).toBe(undefined);
});

test("values are bare only when the parser can read them back", () => {
  expect(formatQueryValue("stone")).toBe("stone");
  expect(formatQueryValue("stone slab")).toBe('"stone slab"');
  expect(formatQueryValue("AND")).toBe('"AND"');
  expect(formatQueryValue(null)).toBe("null");
  expect(formatQueryValue(1.5)).toBe("1.5");
});

test("a list field is found before its values", () => {
  const tokens = tokenize('name IN ["stone", "water"]');
  expect(fieldBeforeList(tokens, 3, new Map(fields.map(field => [field.key, field])))).toEqual(fields[0]);
});

test("expression starts include NOT but not binary keywords", () => {
  const [not, and, value] = tokenize("NOT AND stone");
  expect(isExpressionStart(not)).toBe(true);
  expect(isExpressionStart(and)).toBe(false);
  expect(isExpressionStart(value)).toBe(true);
});

test("an overlong query is an error, not a crash", () => {
  const result = parseQuery("a".repeat(MAX_QUERY_LENGTH + 1), fields);
  expect(result.ast).toBe(null);
  expect(result.error?.message).toMatch(/too long/i);
});
