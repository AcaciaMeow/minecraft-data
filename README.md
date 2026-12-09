# Minecraft Data

A website to view and query properties of Minecraft blocks, items and entities, inspired by the [MCPropertyEncyclopedia](https://github.com/JoakimThorsen/MCPropertyEncyclopedia) project. All the data is generated automatically by using [minecraft-data-extractor](https://github.com/CommandLeo/minecraft-data-extractor), which downloads and decompiles the Minecraft client JAR and extracts the data through static analysis.

The website can be found at https://minecraft-data.commandleo.xyz

<p align="center">
  <img src="assets/minecraft-data-blocks.png" alt="The blocks table." width="720">
</p>

## Features

- **Data for multiple versions.** Switch the Minecraft version from the navbar and the current query, filters, and columns are preserved.
- **Properties and variants.** Each block, item, and entity has a wide range of properties. Properties that vary by block state or entity variant appear as separate branches. The properties menu describes each property and controls which ones are visible.
- **Sortable, filterable columns.** Sort by any property, filter each column by value, reorder properties, keep the name column pinned while scrolling, and merge related entries such as stairs, slabs, and wool into families.
- **Search with a powerful query language.** Compare values with `=`, `!=`, `>`, `>=`, `<`, `<=`, and `~`, and combine conditions with the boolean operators `AND`, `OR`, and `NOT`. Queries match lists, numeric ranges, and tags, and blocks can answer placement questions such as `supportsAbove torch`. The search bar autocompletes properties and values and remembers recent queries, and the help panel groups properties by topic. Press `/` or `Ctrl+K` to focus it.
- **Share and export.** The URL includes the version, query, filters, and visible columns, so a link opens the same view. You can also export the current selection as a JSON file.

<details>
<summary>More screenshots</summary>

<p align="center">
  <img src="assets/minecraft-data-items.png" alt="The items table." width="720">
  <br>
  <em>The items page</em>
</p>

<p align="center">
  <img src="assets/minecraft-data-entities.png" alt="The entities table." width="720">
  <br>
  <em>The entities page</em>
</p>

<p align="center">
  <img src="assets/minecraft-data-filtering-showcase.png" alt="An example of filtering through the search bar" width="720">
  <br>
  <em>An example of filtering through the search bar</em>
</p>

</details>

## Development

Prerequisites: Bun 1.4+ or Node.js 22.18+.

```bash
git clone https://github.com/CommandLeo/minecraft-data
cd minecraft-data

bun install
bun run data build
bun run emojis
bun run dev
```

## License

[GNU AGPL-3.0](LICENSE).
