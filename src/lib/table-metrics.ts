/**
 * Table geometry owned by CSS and needed by JavaScript. The values come from
 * tokens.css, so a change there reaches both the layout and the column measurement.
 */

export const TABLE_METRIC_TOKENS = [
  "--table-font-size",
  "--font-sans",
  "--row-height",
  "--cell-pad-x",
  "--cell-border",
  "--subcell-pad-x",
  "--subcell-border",
  "--bool-min-width",
  "--bool-pad-x",
  "--map-dot-size",
  "--family-icon-size",
  "--family-icon-gap",
  "--block-emoji-size",
  "--th-pad-start",
  "--th-pad-end",
  "--th-gap",
  "--th-sort-gap",
  "--sort-icon-size",
  "--filter-trigger-size",
] as const;

// Custom properties resolve their raw text, so anything read as a number must stay a plain length.
export const TABLE_METRIC_LENGTH_TOKENS = TABLE_METRIC_TOKENS.filter(name => name !== "--font-sans");

export interface TableMetrics {
  fontSize: number;
  fontFamily: string;
  rowHeight: number;
  cellPadX: number;
  cellBorder: number;
  subcellPadX: number;
  subcellBorder: number;
  boolMinWidth: number;
  boolPadX: number;
  mapDotSize: number;
  familyIcon: number;
  blockEmoji: number;
  headerOverhead: number;
}

type StyleReader = Pick<CSSStyleDeclaration, "getPropertyValue">;

export function readTableMetrics(style: StyleReader = getComputedStyle(document.documentElement)): TableMetrics {
  const length = (name: string) => {
    const value = Number.parseFloat(style.getPropertyValue(name));
    if (!Number.isFinite(value)) throw new Error(`CSS length token ${name} is missing or not a number`);
    return value;
  };
  const fontFamily = style.getPropertyValue("--font-sans").trim();
  if (!fontFamily) throw new Error("CSS token --font-sans is missing");

  return {
    fontSize: length("--table-font-size"),
    fontFamily,
    rowHeight: length("--row-height"),
    cellPadX: length("--cell-pad-x"),
    cellBorder: length("--cell-border"),
    subcellPadX: length("--subcell-pad-x"),
    subcellBorder: length("--subcell-border"),
    boolMinWidth: length("--bool-min-width"),
    boolPadX: length("--bool-pad-x"),
    mapDotSize: length("--map-dot-size"),
    familyIcon: length("--family-icon-size") + length("--family-icon-gap"),
    blockEmoji: length("--block-emoji-size") + length("--family-icon-gap"),
    headerOverhead:
      length("--th-pad-start") +
      length("--th-pad-end") +
      length("--th-gap") +
      length("--th-sort-gap") +
      length("--sort-icon-size") +
      length("--filter-trigger-size"),
  };
}
