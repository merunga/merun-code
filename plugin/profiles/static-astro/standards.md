# Profile standards: static-astro

Conventions for every project on this profile. All commands run from the project root, which may be a subfolder of the repository.

## Stack

- Astro (static output), Markdown rendered by Astro's native processor (Sätteri), images through `astro:assets` with sharp.
- Plain `.astro` components, plain CSS and small `<script>` modules. No UI framework islands, no Tailwind, no TypeScript tooling.
- Exact versions in `package.json`. Add a dependency only when the person's request needs it, and pin it.

## Structure

- Content the person edits lives in the folders listed under `content` in `.merun/project.json` (`content/` in new projects): Markdown with frontmatter, images next to the text that uses them. Its format is validated by the schemas in `src/content.config.js`; when the format changes, update the schema and any guide for people who edit content.
- `src/pages/` routes, `src/layouts/` and `src/components/` markup, `src/styles/global.css` styles with design tokens on `:root`, `src/lib/` helpers, `src/scripts/` browser scripts.
- `public/` is copied as is. `test/` holds `node:test` checks over `dist/`.

## Rules

- Internal links and assets use `import.meta.env.BASE_URL`, never a hard-coded `/`, so the site works under a prefix (`BASE_PATH=/prefix/ npm run build`).
- Astro escapes template text. Use `set:html` only with HTML the site generated and escaped itself.
- Smart punctuation stays off: never rewrite the person's text.
- Bare URLs on their own line become embeds (YouTube, Vimeo, Spotify, Scratch) through `src/lib/markdown.js`; external links open in a new tab.
- Photos: keep originals in the content folders; Astro generates thumbnails and caches them in `node_modules/.astro`.
- UI text and `lang` follow the person's language.

## Commands (profile contract)

- Install: `npm ci`
- Dev server: `npm run dev -- --background`, then `npx astro dev status|stop|logs`. Port from `PORT` (default 4321). Claude Code's preview pane uses `npm run dev -- --ignore-lock` in the foreground.
- Build: `npm run build` (output in `dist/`).
- Check: `npm test` (build plus checks: every page built, every local link and image exists, no unresolved values).
- Specs: `npx openspec validate --all --strict`.
- Deploy: Cloudflare Workers Builds with `wrangler.jsonc`; `main` is production, other branches get previews.

## When something fails

- Schema errors from Astro are in English ("Unrecognized key", "Required"): explain them to the person in their language, naming the file and the field.
- The dev server works through the preview tunnel without live reload; ask the person to refresh.
