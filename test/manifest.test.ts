import { expect, test } from "vitest";

import type { Manifest } from "#lib/dataset.ts";
import { resolveVersion } from "#lib/manifest.ts";

const manifest: Manifest = {
  latest: "26.3",
  versions: [
    { id: "26.4-snapshot-9", type: "snapshot", datasets: {} },
    { id: "26.3", type: "release", datasets: {} },
    { id: "26.2", type: "release", datasets: {} },
  ],
};

test("a removed build link resolves to the current build of its version", () => {
  expect(resolveVersion(manifest, "26.4-snapshot-8")).toBe("26.4-snapshot-9");
  expect(resolveVersion(manifest, "26.4-snapshot-9")).toBe("26.4-snapshot-9");
  expect(resolveVersion(manifest, "26.4-pre1")).toBe("26.4-snapshot-9");
  expect(resolveVersion(manifest, "26.4-rc1")).toBe("26.4-snapshot-9");

  const candidates: Manifest = {
    latest: "26.3",
    versions: [{ id: "26.4-rc2", type: "snapshot", datasets: {} }, ...manifest.versions],
  };
  expect(resolveVersion(candidates, "26.4-pre1")).toBe("26.4-rc2");
  expect(resolveVersion(candidates, "26.4-rc1")).toBe("26.4-rc2");
});

test("a build whose version has released resolves to that release", () => {
  const released: Manifest = {
    latest: "26.4",
    versions: [{ id: "26.4", type: "release", datasets: {} }, ...manifest.versions],
  };
  expect(resolveVersion(released, "26.4-snapshot-8")).toBe("26.4");
  expect(resolveVersion(released, "26.4-rc1")).toBe("26.4");

  expect(resolveVersion(manifest, "26.3-pre1")).toBe("26.3");
  expect(resolveVersion(manifest, "26.2-snapshot-1")).toBe("26.2");
});

test("an unknown version resolves to the latest version", () => {
  expect(resolveVersion(manifest, "26.3")).toBe("26.3");
  expect(resolveVersion(manifest, "26.9")).toBe("26.3");
  expect(resolveVersion(manifest, "25.1-snapshot-3")).toBe("26.3");
  expect(resolveVersion(manifest, undefined)).toBe("26.3");
  expect(resolveVersion(null, "26.4-snapshot-8")).toBe(null);

  // A build of 1.21 must not resolve to the unrelated 1.21.4 release.
  const nested: Manifest = {
    latest: "26.3",
    versions: [
      { id: "1.21.4", type: "release", datasets: {} },
      { id: "26.3", type: "release", datasets: {} },
    ],
  };
  expect(resolveVersion(nested, "1.21-pre1")).toBe("26.3");
});
