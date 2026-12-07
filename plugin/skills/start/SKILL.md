---
name: start
description: Create a new website from scratch, finish a site just created with the Deploy to Cloudflare button, reconnect a project that moved to a new owner, or bring an existing site under merun-code (including a folder of a larger repository). Use when the person says they want a website, asks to use merun-code on a repository, or when a session starts on a project whose setup is incomplete.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/adopt.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/finish.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/rehome.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/doctor.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" *)
---

# Start

Speak in the person's language and in plain words. Ask only what you cannot find out yourself, one question at a time. Never mention branches, commits, pull requests or specs unless the person asks: describe what changed for them and their site.

Steps that need the person's hands have illustrated guides. Link the one for the current step, in their language if it exists: `https://github.com/merunga/merun-code/blob/main/docs/guides/<lang>/<guide>.md` (`es` or `en`). Never ask for passwords, tokens or codes in the chat.

## 1. Where are we?

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs"` and look at the repository:

- **No repository attached to the session:** start from scratch (section 2).
- **A repository that looks like the profile's template without `.merun/`** (`wrangler.jsonc` and `astro.config.mjs` with `site.example.workers.dev`): a site just created with the Deploy to Cloudflare button. Finish it (section 3).
- **A merun-code project:** run `node "${CLAUDE_PLUGIN_ROOT}/scripts/doctor.mjs"`.
  - If its `repository` finding is false, or null with a note that the production URL is on another account, the project probably moved to a new owner. Ask in one line whether the site should now be published from their own Cloudflare account. If yes, go to section 4.
  - Otherwise say it is ready, run the `doctor` skill and offer `help`.
- **A repository with an existing site** (for example `package.json` with `astro`): adopt (section 5).
- **A repository without a site**, or the person wants a new site in a subfolder: create in place (section 6).

## 2. From scratch (no repository yet)

Ask first, and skip whatever already exists. Many people already have GitHub or Cloudflare accounts.

1. **GitHub:** "Do you already have a GitHub account?"
   - If not: guide `github-account`.
   - If they do: make sure they know their username and can sign in on their phone.
2. **Cloudflare:** "Do you already have a Cloudflare account?"
   - If not: guide `cloudflare-account`.
   - If they do, nothing to create. Their sites will live at `<name>.<their subdomain>.workers.dev`.
3. **Name:** agree on a short name for the site: lowercase letters, digits and dashes. It becomes the repository name and part of the web address.
4. **Create the site:** give the profile's `deployButton` link (in `${CLAUDE_PLUGIN_ROOT}/profiles/static-astro/profile.json`) with guide `deploy-button`. In that flow they connect GitHub and Cloudflare, use the agreed name for the repository and the Worker, and press Deploy. Ask them to tell you the web address it shows at the end, or to paste a screenshot.
5. **Give Claude access** to the new repository: guide `claude-github-access`.
6. **Continue in a session attached to the new repository.** Give them this link, with the repository and a prompt filled in:
   `https://claude.ai/code?repositories=<owner>/<name>&prompt=<URL-encoded "Terminemos de preparar mi sitio" in their language>`
   Explain that the new session picks up where this one stopped. If the merun tools are missing there, the project itself tells them how to add them (guide `add-plugin`).

## 3. Finish a site created with the button

1. From the web address they saw, or the production check of the repository, get the Workers subdomain (`<name>.<subdomain>.workers.dev`). Ask if unknown.
2. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/finish.mjs" --dir <project folder> --lang <code> --workers-subdomain <subdomain>`. It keeps the name chosen in the button flow and writes `.merun/` and the release workflow.
3. Rewrite `content/pages/index.md` and `about.md` with the person's own words about the site, in their language. Ask two or three short questions if you have nothing yet: what the site is for, who will visit it, and what to put on the home page. Write rules in `CLAUDE.md` above the `@.merun/profile.md` line only if they mentioned some (audience, tone, privacy).
4. Run `commands.install` and the `check` skill. Run `npx openspec init --tools none --no-animation` and write the initial specs as in section 5. Create `CHANGELOG.md` with a title in their language.
5. Run the `doctor` skill (previews need the `*.<subdomain>.workers.dev` wildcard: guide `allowed-domains`). Show it with the `preview` skill.
6. Offer to publish this first version when they like it.

## 4. A project that moved to a new owner

This happens when someone hands their site over, or forks it: the repository arrives with another person's web address and preview link.

1. Make sure the site is connected to Workers Builds in **their** Cloudflare account. If it is not, guide `connect-existing-repo`: Workers & Pages › Create › Import a repository, with the root directory set to the project folder. Ask for the web address it shows.
2. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/rehome.mjs" --dir <project folder> --site <their web address>`. It updates the address in the site and in `.merun/`, drops the previous owner's preview link, and records the repository. Then replace the previous address in the project's README and docs, and tell the person that any notes about the previous owner's preview link (for example a tunnel folder) no longer apply to them.
3. Their own private preview link comes later (a relay in their account). Until then `preview` uses the published preview of each change, which needs the wildcard host: guide `allowed-domains`.
4. Run the `check` and `doctor` skills. Save a checkpoint ("<site> ahora se publica desde tu cuenta" in their language).
5. Offer to publish, so the site goes live at their address with their first version.

## 5. Adopt an existing site

1. Find the project folder (where its `package.json` is). Confirm it with the person in one line if the repository has several.
2. Gather these, from the repository first:
   - production URL: deploy config, README, Workers Builds checks
   - content folders: where the Markdown and images people edit live
   - person's language: their messages and the existing content
   - preview tunnel URL, if the repository documents one

   If the site is not on Cloudflare yet, use guide `connect-existing-repo` first.
3. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/adopt.mjs" --dir <folder> --site <production URL> --lang <code> --content <folder/> [--content <folder/>] [--tunnel-url <relay URL>]`. It writes `.merun/`, adds the `@.merun/profile.md` import to the existing `CLAUDE.md` (or `AGENTS.md` behind it) without changing the rules, installs the plugin check and the release workflow. If it reports `needs`, install them pinned in that folder (`npm install -D -E <package@version>`).
4. Read the project's existing agent rules. Stack conventions that `.merun/profile.md` now covers can be removed from them, but only with the person's agreement. Their own rules (privacy, tone, visual style) always stay.
5. **Initial specs.** Run `npx openspec init --tools none --no-animation` in the folder and set the `context` in `openspec/config.yaml`. Write `openspec/specs/<capability>/spec.md` describing what the site does today: pages, content format, filters, galleries, embeds, privacy rules. Follow the language rules of the `spec` skill. Run `commands.specs`.
6. **Changelog.** Create `CHANGELOG.md` in the person's language, with a title and one line saying the site starts being maintained with merun-code.
7. Run the `check` and `doctor` skills. Save a checkpoint ("<site> ahora se mantiene con merun-code" in their language).
8. Tell the person what changed for them in two lines: nothing visible on the site; from now on they ask for changes, see them, and publish when they want.

## 6. Create in place (a repository without a site, or a subfolder)

1. Agree on a short name (lowercase letters, digits and dashes), and on the folder: the repository root if it is empty, otherwise a subfolder such as `sites/<name>`.
2. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs" --dir <folder> --name <name> --lang <code> [--workers-subdomain <subdomain>]`.
3. Continue with steps 3 to 5 of section 3.
4. Connect it to Workers Builds with guide `connect-existing-repo`, setting the root directory to the folder. Until then the private preview link works.
