import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { embeds } from "./src/lib/markdown.js";

export default defineConfig({
  site: "https://site.example.workers.dev",
  base: process.env.BASE_PATH || "/",
  trailingSlash: "always",
  devToolbar: { enabled: false },
  server: { port: Number(process.env.PORT) || 4321, host: true, allowedHosts: true },
  markdown: { processor: satteri({ mdastPlugins: [embeds], features: { smartPunctuation: false } }) },
});
