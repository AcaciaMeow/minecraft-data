import { t, type MessageKey } from "#i18n/core.ts";

/** Enum-like property values that have a display label distinct from the query value. */
const VALUE_KEYS: Record<string, Record<string, MessageKey>> = {
  rarity: {
    common: "value.rarity.common",
    uncommon: "value.rarity.uncommon",
    rare: "value.rarity.rare",
    epic: "value.rarity.epic",
  },
};

export function propertyValueLabel(fieldKey: string, value: string): string | undefined {
  const key = VALUE_KEYS[fieldKey]?.[value.toLowerCase()];
  return key ? t(key) : undefined;
}
