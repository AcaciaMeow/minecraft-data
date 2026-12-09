import type { FamilyMember, Row } from "./data-types.ts";

const collator = new Intl.Collator(undefined, { sensitivity: "base" });

/** Maps every block tag to the blocks that carry it. */
export function indexBlockTags(rows: readonly Row[]): Map<string, FamilyMember[]> {
  const tags = new Map<string, FamilyMember[]>();

  for (const row of rows) {
    if (typeof row.id !== "string" || typeof row.name !== "string" || !Array.isArray(row.blockTags)) continue;
    for (const tag of row.blockTags) {
      if (typeof tag !== "string") continue;
      const members = tags.get(tag);
      if (members) members.push({ id: row.id, name: row.name });
      else tags.set(tag, [{ id: row.id, name: row.name }]);
    }
  }

  for (const members of tags.values()) members.sort((left, right) => collator.compare(left.name, right.name));
  return tags;
}
