const DYE_COLOR_FALLBACKS: Record<string, string> = {
  // MapColor has no COLOR_WHITE or COLOR_LIME field; those dyes use other entries.
  white: "snow",
  lime: "color_light_green",
};

/** Map colors are keyed by palette name, but some datasets store the bare dye name. */
export function lookupMapColor(palette: Record<string, string>, value: string): string | undefined {
  return palette[value] ?? palette[`color_${value}`] ?? palette[DYE_COLOR_FALLBACKS[value] ?? ""];
}
