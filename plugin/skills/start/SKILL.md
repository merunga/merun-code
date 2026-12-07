---
name: start
description: Create a new website project or bring an existing site under merun-code (adopt), including a site inside a folder of a larger repository. Use when the person says they want a website, or asks to use merun-code on the current repository or folder.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/adopt.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/doctor.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" *)
---

# Start

Speak in the person's language and in plain words. Ask only what you cannot find out yourself, one question at a time. Never mention branches, commits, pull requests or specs unless the person asks: describe what changed for them and their site.

## 1. Where are we?

- `node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs"` succeeds: this is already a merun-code project. Say so, run the `doctor` skill and offer what they can do next (`help`).
- No repository attached to the session and no project: creating a brand-new repository from a conversation is not available yet. Say so plainly. Explain that they can create an empty repository on GitHub, attach it to a new session and ask again.
- A repository with an existing site (for example `package.json` with `astro`): **adopt** (section 3).
- A repository without a site, or the person wants a new site in a subfolder: **create** (section 2).

## 2. Create

1. Agree on a short name: lowercase letters, digits and dashes. It is used for the web address. Agree also on the folder: the repository root if it is empty, otherwise a subfolder such as `sites/<name>`.
2. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs" --dir <folder> --name <name> --lang <person's language code> [--workers-subdomain <subdomain>]`. The default profile is `static-astro`.
3. In the new folder, rewrite `content/pages/index.md` and `about.md` with the person's first words about the site, in their language. Write `CLAUDE.md` rules in their language above the `@.merun/profile.md` line, only if they mentioned rules (audience, tone, privacy).
4. Run `commands.install`. Run the `check` skill.
5. Show it with the `preview` skill.
6. Deployment needs Cloudflare Workers Builds connected to the repository with the project folder as root directory. That is a one-time step in the Cloudflare dashboard. Give the steps, and say that until then the private preview link works.

## 3. Adopt

1. Find the project folder (where its `package.json` is) and confirm it with the person in one line if the repository has several.
2. Gather these, from the repository first:
   - production URL: deploy config, README, Workers Builds checks
   - content folders: where the Markdown and images people edit live
   - person's language: their messages and the existing content
   - preview tunnel URL, if the repository documents one
3. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/adopt.mjs" --dir <folder> --site <production URL> --lang <code> --content <folder/> [--content <folder/>] [--tunnel-url <relay URL>]`. It writes `.merun/`, adds the `@.merun/profile.md` import to the existing `CLAUDE.md` (or `AGENTS.md` behind it) without changing the rules, and installs the plugin check. If it reports `needs`, install them pinned in that folder (`npm install -D -E <package@version>`).
4. Read the project's existing agent rules. Stack conventions that `.merun/profile.md` now covers can be removed from them, but only with the person's agreement. Their own rules (privacy, tone, visual style) always stay.
5. **Initial specs.** Run `npx openspec init --tools none --no-animation` in the folder. Set the `context` in `openspec/config.yaml`. Then write `openspec/specs/<capability>/spec.md` describing what the site does today: pages, content format, filters, galleries, embeds, privacy rules. Language rules as in the `spec` skill. Run `commands.specs`.
6. **Changelog.** Create `CHANGELOG.md` in the person's language with only a title and one line saying the site starts being maintained with merun-code; versions are added on each publication.
7. Run the `check` and `doctor` skills. Save a checkpoint ("<site> ahora se mantiene con merun-code" in their language).
8. Tell the person what changed for them in two lines: nothing visible on the site; from now on they ask for changes, see them, and publish when they want. Publishing this setup is their decision, like any other change.
