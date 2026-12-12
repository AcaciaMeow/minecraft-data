import { createContext, useContext } from "react";

import type { FamilyMember } from "#lib/data-types.ts";

/** Blocks per block tag, provided once per table so placement chips can list them. */
export const TagBlocksContext = createContext<ReadonlyMap<string, FamilyMember[]> | null>(null);

export function useTagBlocks(): ReadonlyMap<string, FamilyMember[]> | null {
  return useContext(TagBlocksContext);
}

/** Block id to emoji image URL, provided once per table so hover cards can show block icons. */
export const EmojiContext = createContext<Record<string, string>>({});

export function useEmojis(): Record<string, string> {
  return useContext(EmojiContext);
}

/** Both emoji sets, for value decorations that need item icons on blocks or block icons on entities. */
export const ValueEmojiContext = createContext<{
  blocks: Record<string, string>;
  items: Record<string, string>;
}>({ blocks: {}, items: {} });

export function useValueEmojiSets(): {
  blocks: Record<string, string>;
  items: Record<string, string>;
} {
  return useContext(ValueEmojiContext);
}
