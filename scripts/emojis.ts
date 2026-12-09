import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

import { runRender } from "minecraft-emojis";

const EMOJI_SIZE = 32;
const DEFAULT_VERSION = "latest";
const CACHE_ENV = "MINECRAFT_DATA_CACHE_DIR";
const PROGRAM = path.basename(process.argv[1] ?? "emojis").replace(/\.[^.]+$/, "");
const root = path.resolve(import.meta.dirname, "..");
const defaultCacheDir = process.env[CACHE_ENV] ?? ".cache";

const HELP = `Minecraft emoji builder

Usage:
  ${PROGRAM} [options]

Options:
  --version <id>         emoji version (default: ${DEFAULT_VERSION})
  --cache-dir <dir>      emoji cache (default: $${CACHE_ENV} or .cache)
  --help                 show this help`;

/** One universal map for every data version; entries the emoji set does not cover stay blank. */
interface EmojiManifest {
  version: string;
  blocks: Record<string, string>;
  items: Record<string, string>;
}

/** Renders the universal block and item emoji set into `dir` and returns the id maps. */
async function buildEmojis(options: { cacheDir: string; dir: string; version?: string }): Promise<EmojiManifest> {
  // No `out`: the package renders in memory and writes nothing.
  const { rendered, manifest } = await runRender([], {
    size: String(EMOJI_SIZE),
    version: options.version,
    cacheDir: options.cacheDir,
    primary: true,
    items: true,
    silent: false,
  });

  // Replace the set only after a successful render, so a failed run keeps the previous one.
  fs.rmSync(options.dir, { recursive: true, force: true });
  fs.mkdirSync(options.dir, { recursive: true });

  const names = new Set<string>();
  for (const emoji of rendered) {
    if (!emoji.png) continue;
    fs.writeFileSync(path.join(options.dir, `${emoji.name}.png`), emoji.png);
    names.add(emoji.name);
  }

  const keepRendered = (map: Record<string, string>) =>
    Object.fromEntries(Object.entries(map).filter(([, emoji]) => names.has(emoji)));

  return {
    version: manifest.minecraft,
    blocks: keepRendered(manifest.primaryEmojis),
    items: keepRendered(manifest.itemEmojis),
  };
}

const { values } = parseArgs({
  options: {
    version: { type: "string" },
    "cache-dir": { type: "string", default: defaultCacheDir },
    help: { type: "boolean", default: false },
  },
});

if (values.help) {
  console.log(HELP);
} else {
  const emojiDir = path.join(root, "public", "emojis");
  const cacheDir = path.resolve(root, values["cache-dir"]!);
  const emojis = await buildEmojis({ cacheDir, dir: emojiDir, version: values.version });

  const manifestPath = path.join(emojiDir, "manifest.json");
  fs.writeFileSync(`${manifestPath}.tmp`, JSON.stringify(emojis));
  fs.renameSync(`${manifestPath}.tmp`, manifestPath);

  const blocks = Object.keys(emojis.blocks).length;
  const items = Object.keys(emojis.items).length;
  console.log(
    `Emojis for Minecraft ${emojis.version}: ${blocks.toLocaleString()} blocks · ${items.toLocaleString()} items in ${emojiDir}.`,
  );
}
