import { expect, test } from "vitest";

import { compareRangeSet, isRangeSet, isRangeTuple, rangeKey, rangeLabel, rangeOutcomes } from "#lib/range.ts";

test("an interval and a union of exact values are different shapes", () => {
  expect(isRangeTuple([15, 30])).toBe(true);
  expect(isRangeTuple([15])).toBe(false);
  expect(isRangeTuple([15, "30"])).toBe(false);

  expect(isRangeSet([[15, 30]])).toBe(true);
  expect(isRangeSet([15, 30])).toBe(true); // two exact values
  expect(isRangeSet([20, [40, 100]])).toBe(true);
  expect(isRangeSet([])).toBe(false);
  expect(isRangeSet([[30, 15]])).toBe(false);
  expect(isRangeSet([[15, 30, 40]])).toBe(false);
});

test("normalization treats bare numbers as exact values", () => {
  expect(rangeOutcomes(20)).toEqual([[20, 20]]);
  expect(rangeOutcomes([20, 40])).toEqual([
    [20, 20],
    [40, 40],
  ]);
  expect(rangeOutcomes([[20, 40]])).toEqual([[20, 40]]);
});

test("numeric sets sort, merge and deduplicate", () => {
  expect(rangeOutcomes([150, [40, 100], 20])).toEqual([
    [20, 20],
    [40, 100],
    [150, 150],
  ]);
  expect(
    rangeOutcomes([
      [10, 20],
      [15, 25],
    ]),
  ).toEqual([[10, 25]]);
  expect(
    rangeOutcomes([
      [10, 20],
      [20, 30],
    ]),
  ).toEqual([[10, 30]]);
  expect(rangeOutcomes([20, [20, 30]])).toEqual([[20, 30]]);
  expect(rangeOutcomes([[20, 20]])).toEqual([[20, 20]]);
  expect(rangeOutcomes([20, 20])).toEqual([[20, 20]]);
});

test("labels collapse exact values and keys preserve the intervals", () => {
  expect(rangeLabel([[15, 30]])).toBe("15–30");
  expect(rangeLabel([20, [40, 100], 150])).toBe("20, 40–100, 150");
  expect(rangeLabel([20, 40])).toBe("20, 40");

  expect(rangeKey([[15, 30]])).toBe("r:15:30");
  expect(rangeKey([20, [40, 100], 150])).toBe("r:20:20|40:100|150:150");
  expect(rangeKey([20, 40])).toBe("r:20:20|40:40");
});

test("range comparisons match when any possible value satisfies them", () => {
  const ranges = rangeOutcomes([20, [40, 100], 150])!;

  expect(compareRangeSet(ranges, "=", 60)).toBe(true);
  expect(compareRangeSet(ranges, "=", 30)).toBe(false);
  expect(compareRangeSet(ranges, "!=", 60)).toBe(false);
  expect(compareRangeSet(ranges, "!=", 30)).toBe(true);

  expect(compareRangeSet(ranges, ">", 100)).toBe(true);
  expect(compareRangeSet(ranges, ">", 150)).toBe(false);
  expect(compareRangeSet(ranges, "<", 150)).toBe(true);
  expect(compareRangeSet(ranges, "<", 20)).toBe(false);

  expect(compareRangeSet(ranges, ">=", 50)).toBe(true);
  expect(compareRangeSet(ranges, ">=", 150)).toBe(true);
  expect(compareRangeSet(ranges, ">=", 151)).toBe(false);
  expect(compareRangeSet(ranges, "<=", 50)).toBe(true);
  expect(compareRangeSet(ranges, "<=", 20)).toBe(true);
  expect(compareRangeSet(ranges, "<=", 19)).toBe(false);

  // The two inequalities look at different possible values, so both can match.
  expect(compareRangeSet(ranges, ">=", 50) && compareRangeSet(ranges, "<=", 50)).toBe(true);
});

test("equality comparisons remain negations of each other", () => {
  const ranges = rangeOutcomes([20, [40, 100], 150])!;
  for (const target of [10, 20, 30, 40, 60, 100, 150, 200]) {
    expect(compareRangeSet(ranges, "=", target)).toBe(!compareRangeSet(ranges, "!=", target));
  }
});
