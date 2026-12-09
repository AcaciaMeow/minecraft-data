import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), react()],
  server: {
    watch: {
      // Generated assets and caches are written by scripts, not edited during dev.
      ignored: ["**/.cache/**", "**/.cloudflare/**", "**/public/data/**", "**/public/emojis/**"],
    },
  },
});
