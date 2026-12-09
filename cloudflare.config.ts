import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "minecraft-data",
    compatibilityDate: "2026-11-20",
    domains: ["minecraft-data.commandleo.xyz"],
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
