import type { DatasetName, FieldMeta } from "#data/fields.ts";

import type { QueryField, QueryValue } from "./query/types.ts";
import type { NumericRanges } from "./range.ts";

export interface FieldInfo extends FieldMeta {
  label: string;
  description?: string;
  unit?: string;
  kind: QueryField["kind"];
  /** String values the field accepts besides its kind, such as sticky's `partial`. */
  literals?: readonly string[];
  /** A numeric field whose values may be unions of exact values and `[min, max]` intervals. */
  range?: boolean;
  /** Some rows store a state-keyed map instead of a scalar. */
  conditional?: boolean;
  nullable: boolean;
  /** Position in the dataset's default columns; undefined when hidden by default. */
  defaultOrder?: number;
  /** Show a block emoji slot in this field's cells, even for blocks without an emoji. */
  emoji?: boolean;
}

export interface Row {
  id: string | string[];
  rowKey?: string;
  family?: FamilyInfo;
  [key: string]: unknown;
}

export interface FamilyMember {
  id: string;
  name: string;
}

export interface FamilyInfo {
  label: string;
  members: FamilyMember[];
  variantFields?: string[];
  /** The member list is a subset of the dataset family, so single values are not family-wide. */
  filtered?: boolean;
}

export interface FacetValue {
  key: string;
  value: QueryValue;
  label: string;
  /** Set when the value is a stored numeric set; `value` is null then. */
  ranges?: NumericRanges;
  count: number;
}

export interface Facet {
  values: FacetValue[];
}

export interface Dataset {
  name: DatasetName;
  version: string;
  rows: Row[];
  fields: FieldInfo[];
  facets: Map<string, Facet>;
  mapColors: Record<string, string>;
  /** Block id to emoji image URL. */
  emojis: Record<string, string>;
  /** Both emoji sets, for decorations that need the other one than the dataset's own. */
  emojiSets?: { blocks: Record<string, string>; items: Record<string, string> };
  /** Every block tag and the blocks that carry it. */
  tagBlocks: Map<string, FamilyMember[]>;
}
