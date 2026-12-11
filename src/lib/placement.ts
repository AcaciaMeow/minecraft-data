import type { PlacementRelation, PlacementTerm } from "minecraft-data-extractor";

import { t } from "#i18n/core.ts";

type PlacementPredicateKind = "face" | "tag" | "block" | "fluidTag" | "comparison" | "word";

interface PlacementTermView {
  relation?: PlacementRelation;
  /** Words before a monospaced id, such as `tag`, `fluid tag` or `block`. */
  prefix?: string;
  /** Monospaced part of the predicate: a tag or block id. */
  code?: string;
  /** Full block tag id, used to list the tag's blocks on hover. */
  tagId?: string;
  /** Full predicate text, also used for measurement and filters. */
  label: string;
  negated: boolean;
  kind: PlacementPredicateKind;
}

interface PlacementClauseView {
  terms: PlacementTermView[];
}

/** Arrow shown inside a relation pill; compass directions and `attached` stay word-only. */
export const RELATION_GLYPHS: Partial<Record<PlacementRelation, string>> = {
  below: "↓",
  above: "↑",
  sides: "↔",
};

const FACE_LABELS: Record<string, string> = {
  full: "full",
  center: "center",
  rim: "rim",
  topFaceFull: "top face, full",
  topFaceCenter: "top face, center",
  topFaceRim: "top rim",
  bottomFaceFull: "bottom face, full",
  bottomFaceCenter: "bottom face, center",
  sideFaceFull: "side face, full",
  topFaceCollision: "top face collision",
  bottomFaceCollision: "bottom face collision",
  sideFaceCollision: "side face collision",
};

const WORD_LABELS: Record<string, string> = {
  solid: "solid",
  liquid: "liquid",
  air: "air",
  water: "water",
  lava: "lava",
  empty: "empty",
  sky: "sky",
  self: "self",
  complex: "complex",
};

const COMPARISONS: Record<string, string> = { ">=": "≥", "<=": "≤", ">": ">", "<": "<", "=": "=" };

/** Splits the extractor's normalized predicates into the pieces the cell renders. */
function predicateView(predicate: string): {
  view: Omit<PlacementTermView, "relation" | "negated">;
  negated: boolean;
} {
  let text = predicate;
  let negated = false;
  // Old data wrote negation into the predicate; the current extractor sets `negated` instead.
  if (text.startsWith("notTag=")) {
    text = `tag=${text.slice("notTag=".length)}`;
    negated = true;
  } else if (text.startsWith("notBlock=")) {
    text = `block=${text.slice("notBlock=".length)}`;
    negated = true;
  } else if (/^not[A-Z]/.test(text)) {
    text = `${text[3]!.toLowerCase()}${text.slice(4)}`;
    negated = true;
  }
  return { view: basePredicateView(text), negated };
}

function basePredicateView(predicate: string): Omit<PlacementTermView, "relation" | "negated"> {
  if (predicate.startsWith("tag=")) {
    const id = predicate.slice("tag=".length);
    return { kind: "tag", tagId: id, prefix: "tag", code: `#${id}`, label: `tag #${id}` };
  }
  if (predicate.startsWith("fluidTag=")) {
    const id = predicate.slice("fluidTag=".length);
    return { kind: "fluidTag", prefix: "fluid tag", code: `#${id}`, label: `fluid tag #${id}` };
  }
  if (predicate.startsWith("block=")) {
    const id = predicate.slice("block=".length);
    return { kind: "block", prefix: "block", code: id, label: `block ${id}` };
  }

  const face = FACE_LABELS[predicate];
  if (face) return { kind: "face", label: face };

  const word = WORD_LABELS[predicate];
  if (word) return { kind: "word", label: word };

  const comparison = /^([a-zA-Z]+)\s*(>=|<=|>|<|=)\s*(-?\d+(?:\.\d+)?)$/.exec(predicate);
  if (comparison) {
    const [, name, operator, value] = comparison;
    return { kind: "comparison", label: `${humanize(name!)} ${COMPARISONS[operator!]} ${value}` };
  }

  return { kind: "word", label: humanize(predicate) };
}

/** Relation plus predicate as one line, for measurements and facet labels. */
export function termText(term: PlacementTermView): string {
  const relation = term.relation ? `${term.relation} ` : "";
  const not = term.negated ? "not " : "";
  return `${not}${relation}${term.label}`;
}

export function termView(term: PlacementTerm): PlacementTermView {
  const { view, negated: legacyNegated } = predicateView(term.predicate);
  return {
    ...view,
    ...(term.relation ? { relation: term.relation } : {}),
    negated: Boolean(term.negated) !== legacyNegated,
  };
}

/** One view per clause; only arrays reach the renderer, condition maps are split first. */
export function parseClauses(value: unknown): PlacementClauseView[] {
  if (!Array.isArray(value)) return [];
  return (value as PlacementTerm[][]).map(terms => ({ terms: terms.map(termView) }));
}

/** Per-state alternatives of a raw field value, flattening condition maps. */
interface PlacementVariantEntry {
  /** State or member conditions that select this variant, innermost last. */
  keys: string[];
  clauses: PlacementTerm[][];
}

export function placementVariantEntries(value: unknown, keys: string[] = []): PlacementVariantEntry[] {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return [{ keys, clauses: value as PlacementTerm[][] }];
  if (typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => placementVariantEntries(child, [...keys, key]));
  }
  return [];
}

function placementVariants(value: unknown): PlacementTerm[][][] {
  return placementVariantEntries(value).map(entry => entry.clauses);
}

/** Every term of every state, as display text, for facet values. */
export function placementTermLabels(value: unknown): string[] {
  const labels: string[] = [];
  for (const clauses of placementVariants(value)) {
    for (const clause of clauses) {
      for (const term of clause) labels.push(termText(termView(term)));
    }
  }
  return labels;
}

interface PlacementLine {
  text: string;
  /** Chips, gaps and the `or`/`and` words that plain text measurement does not see. */
  extra: number;
}

/** Clause lines with an allowance for the rendered chips, used for column widths. */
export function placementLines(value: unknown): PlacementLine[] {
  if (!Array.isArray(value)) return [];
  return (value as PlacementTerm[][]).map(terms => {
    const views = terms.map(termView);
    const text = views
      .map(
        view =>
          `${view.negated ? `${t("placement.not")} ` : ""}${view.relation ? `${view.relation} ` : ""}${view.label}`,
      )
      .join(` ${t("placement.or")} `);
    const pills = views.filter(view => view.relation).length;
    const words = views.filter(view => view.negated).length;
    return {
      text,
      extra: pills * 24 + views.length * 6 + Math.max(0, views.length - 1) * 14 + words * 16,
    };
  });
}

function humanize(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .toLowerCase();
}
