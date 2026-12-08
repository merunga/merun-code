# Decisions

Decisions taken during planning, with the reasoning and the alternatives discarded. New decisions are appended; superseded ones are marked, not deleted.

## 2026-12-06 — Initial planning

### Product shape

- **One Claude Code plugin** (`merun`), plus stack profiles and a tunnel Worker, all in this monorepo. Fewer repositories to manage; one place where improvements reach every project.
  - Discarded: copying skills into each project (hard to update), a separate template repository (setup creates projects itself, so GitHub's "Use this template" button is not needed).
- **Claude Code only.** No Codex or other agent compatibility for now.
- **English** for this repository; project specs in the person's language.

### Experience

- **Black box by default, glass box on request.** The person never needs to see propose/apply/verify/review, git, pushes or pull requests. Transparency comes from their own GitHub and Cloudflare accounts, the changelog, and skills that explain what happened.
- **Inverted spec flow.** Apply and preview first; infer the OpenSpec change when the person is satisfied; archive automatically on publish.
- **Claude stops** only for ambiguous requests and before publishing. Publishing is always explicit.
- **Undo only while prototyping.** Published changes are changed through new deltas, and Claude explains this when it comes up.
- **One change set per session.** Parallel sessions are supported; conflicts are integrated on publish, with questions only for real contradictions and a preview pointing at what to check.
- **Every publication is a GitHub release** with a semantic version derived from spec deltas, plus a changelog entry. Rollback to any release is always available and is itself recorded as a release.
- **`help` skill** with a glossary of the terms the person may meet.

### Infrastructure

- **The person owns their accounts** (GitHub, Cloudflare, domain).
- **Cloudflare Workers** with Workers Builds: `main` deploys production, other branches deploy previews.
- **One tunnel relay per person**, serving parallel session previews.
- **Node is required.** It is installed by Claude on local machines; other tooling is pinned per project. This makes the OpenSpec CLI available.
- **Monorepo-safe.** A project may live in a subfolder; several projects may share a repository.
- **Stack profiles.** Static sites first, possibly several static profiles; the contract leaves room for non-static profiles later. The first profile's stack is decided by the pilot.

### Name

- **merun-code**, repository `merunga/merun-code`, plugin namespace `merun`. npm name free on 2026-12-06.
  - Discarded: "Claudeable"/"Claudable". `anymorph-ai/Claudable` (~4k stars, MIT, active) already uses the name for a related but different product (a local Next.js/Electron Lovable-style builder deploying to Vercel), and "Claude" is an Anthropic trademark.
  - Umbrella name and landing page deferred.
- **npm package `merun-code`**, published to npm from this repository with a release workflow and versioned together with the plugin. Its exact scope (bootstrap CLI) is settled in Phase 2.

### Inherited from flexible-yearbook

- Seed for the concept: content in folders and Markdown, agent instructions for guardrails, skills as simple verbs (preview, preview web, deploy), cloud session bootstrap hook, permission allowlist.
- Its custom static generator replaced a Lovable app; it is the baseline for the pilot, not a constraint.

## 2026-12-06 — Onboarding research applied

Based on `docs/research/onboarding.md` (change `2026-12-06-apply-onboarding-research`):

- **Greenfield through Deploy to Cloudflare.** Cloud sessions cannot create repositories; the button copies the template into the person's GitHub, creates the Worker and connects Workers Builds. Local machines may use `gh repo create`.
- **Secrets as network secrets** in cloud sessions, never plain environment variables.
- **Plugin availability check** at session start, since cloud sessions ignore marketplaces declared in a repository; the person adds the marketplace once in their Claude account.
- **GitHub through REST.** The cloud proxy blocks GraphQL (`gh pr`, `gh issue`), tag pushes and branch deletion; release tags are created by the releases API.
- **Rollback is a Git restore commit** published as a new release. Supersedes the earlier idea of restoring the Worker version first, which the next push to `main` undoes.
- **Tunnel keeps its shared access key**: Cloudflare Access asks for a payment card.

## 2026-12-06 — Phase 1 pilot: first static profile on Astro

Pilot: `merunga/flexible-yearbook`, branch `claude/astro-pilot`. The yearbook (14 projects, 258 photos, 334 MB) moved from its custom generator to Astro with visual and functional parity: Playwright screenshots of the home and three project pages at phone and desktop widths match the baseline, except for thumbnail compression noise. The branch builds on Workers Builds and publishes its preview (`claude-astro-pilot`).

### Decision

- **Framework: Astro 7, static output.** Pinned exact versions. No UI framework islands; plain `.astro` components, global CSS and small `<script>` modules.
- **Content: content collection with a strict Zod schema** over the existing folder format (`<slug>/proyecto.md` + `portada/` + `fotos/`). The format non-technical people use did not change.
- **Markdown: Astro's native processor (Sätteri)** with one mdast plugin for bare-URL embeds and external links. Smart punctuation is off so people's text is never rewritten.
- **Images: `astro:assets` with sharp**, cached across builds in `node_modules/.astro`. Originals are served unchanged for the lightbox; thumbnails and cover `srcset` are generated.
- **Styling: plain CSS**, kept from the yearbook. No Tailwind.
- **Paths: root-absolute with a configurable `base`** (`BASE_PATH`). Relative output is not supported by Astro and a post-build rewrite was not worth it.
- **Checks: `node:test` over `dist/`**: pages exist, every local `href`/`src`/`srcset` resolves, no unresolved values (`undefined`, `NaN`), no Google Drive URLs, thumbnails lighter than originals, embed plugin behavior. The schema validates content at build time. No external link checking (flaky, needs network). No `astro check` (would add TypeScript tooling for little gain in a JS project).
- **Dev server: Astro's own.** Astro detects when an agent runs it, moves it to the background, and exposes `astro dev status|stop|logs` with a lock file per project. This replaced the yearbook's `serve.mjs` and `preview.mjs`.

### Comparison with the custom generator

| | Custom generator | Astro |
|---|---|---|
| Code (generator, pages, components, config) | 452 lines (`build.mjs`, `serve.mjs`, `preview.mjs`) | 286 lines |
| Packages / `node_modules` | 34 / 32 MB | 264 / 265 MB |
| Clean build | 17.5 s | 19 s |
| Rebuild with image cache | 17.5 s (no cache) | 1.7 s |
| `npm test` | 16 s | 1.7 s (cached) |
| `dist/` | 356 MB, 551 files | 332 MB, 535 files |
| Content validation | Ad hoc checks for missing files and Drive URLs | Strict schema (unknown keys, types) plus the same checks |
| Dev server | Full rebuild on every save, no live reload | Incremental, live reload locally, built-in background lifecycle |

Astro costs dependencies and install size; it buys a schema for content, fast cached image builds, a maintained dev server and a standard structure that Claude already knows well. For non-technical people the cost is invisible and the schema errors (with the project name) are a direct win.

### Findings for later phases

- **Profile contract draft** (Phase 2): `install` → `npm ci`; `dev` → `npm run dev -- --background` with `astro dev status|stop|logs`, port from `PORT`; `build` → `npm run build`, output `dist/`; `check` → `npm test`; `deploy` → Workers Builds with `wrangler.jsonc` (`assets.directory: ./dist`). The contract should expose the dev server lifecycle (start, status, stop, logs), not just a start command.
- **Tunnel** (Phase 4): the Vite dev server must accept the relay's `Host` (`server.allowedHosts`). The relay has no WebSocket support, so pages load through the tunnel but there is no live reload; adding WebSocket relaying would enable it.
- **Error language**: Astro's schema errors are in English ("Unrecognized key"). Skills must explain them to the person in their language.
- **Claude Code preview** (`.claude/launch.json`) needs the dev server in the foreground: `npm run dev -- --ignore-lock`.
- **Monorepo check deferred to Phase 2**, when the profile template is extracted.
- **Profile standards vs project rules** (change `profile-standards`): the yearbook's `AGENTS.md` mixes Astro conventions with project rules (children's privacy, voseo, visual language). The profile's conventions move to a managed `.merun/profile.md` imported by the project's own instructions file.
- **Session environment in the repository** (change `session-environment`): the branch preview was blocked until hosts were added by hand, and `workers.dev` does not cover subdomains. Each project declares its session needs in `.merun/environment.json`; previews need the wildcard `*.<subdomain>.workers.dev`, which only the person can add in Settings.
- **Network secrets and WebSocket** (change `tunnel-plain-https`): verified in a cloud session that a network secret replaces the `Authorization` header the client sends (the relay accepted a placeholder and even a request with no header). On those connections the proxy drops `Upgrade: websocket`, so the WebSocket tunnel agent gets 426. Until Phase 4 moves the agent to plain HTTPS requests, the tunnel token stays in an environment variable. With the same proxy and no secret on the relay host, the WebSocket agent connects and serves previews (verified the same day), so the upgrade is dropped only on secret-injected connections.

## 2026-12-07 — Phase 2 plugin layout

- **Marketplace at the repository root** (`.claude-plugin/marketplace.json`, name `merun`) pointing to `./plugin`; the plugin holds `skills/` and `hooks/`. Validated with `claude plugin validate` in CI.
- **A project is marked by `.merun/project.json`** (profile and profile version) under its root. The session start hook looks for it up to four levels deep, skipping dependencies, so monorepo projects are found, and adds a short note to Claude's context. It prints nothing outside merun-code projects.
- **Cloud sessions:** the hook exports `NODE_EXTRA_CA_CERTS` to the proxy's CA bundle when it exists, as the yearbook's own hook did.
- **Tunnel agent ships in the plugin**, with its dependencies installed in the plugin's data directory, so projects do not vendor it and npm is not required first.
- **The yearbook's PR #24 (Astro) is merged before adopting it.** Adoption and the rollback drill touch production and need the person's confirmation at each step.

## 2026-12-07 — First profile: static-astro

- **Profiles live inside the plugin** (`plugin/profiles/<name>/`): an installed plugin cannot read files outside its own folder. Each profile has `template/`, `profile.json` (contract and placeholders), `standards.md` (copied to `.merun/profile.md` with a managed-file stamp) and `environment.json` (session needs).
- **Contract shape:** `commands.install`, `commands.dev.{start,status,stop,logs,foreground}`, `commands.build`, `commands.check`, `commands.specs`, plus `output`, `port`, `basePath`, `deploy` and `content`. Every command runs from the project root.
- **Template content model:** Markdown pages in `content/pages/` (`index.md` is the home page), validated by a strict schema. Content stays outside `src/` so people and skills know where text and images live.
- **`plugin/scripts/init.mjs`** creates a project from a profile in an empty folder: copies the template, fills placeholders (name, site URL, language, Workers subdomain) and writes `.merun/project.json`, `.merun/profile.md`, `.merun/environment.json` and the `@.merun/profile.md` import in `CLAUDE.md`. If `CLAUDE.md` exists, the import is appended without touching the rules (following a symlink to `AGENTS.md`).
- **Plugin check in projects:** the template's `.claude/settings.json` has a session start hook that tells Claude what to say if no `merun:` skills are available. Claude sees its own skill list, so no detection logic is needed. Project settings in a monorepo subfolder only load when the session starts in that folder; the plugin's own hook covers the rest.
- **Tests:** `npm test` covers `init`; `npm run test:profiles` scaffolds each profile at a repository root and in a monorepo subfolder under a base path, then installs, builds and runs the profile's checks. Both run in CI.

## 2026-12-07 — Change loop

- **Scripts do the mechanics, skills hold the judgment.** `plugin/scripts/project.mjs` finds the project root (upwards, or the single project below) and returns its profile contract as JSON; `checkpoint.mjs` and `tunnel.mjs` wrap git and the tunnel agent. Skills call them through `${CLAUDE_PLUGIN_ROOT}` with matching `allowed-tools`, so they stay profile-agnostic and need no permission prompts.
- **Checkpoints are commits on a session branch, limited to the project folder.** Each iteration shown to the person is committed with a one-line message in their language (pathspec-limited, so a monorepo's other folders are never touched) and pushed, so work survives an ephemeral container and Workers Builds produces a branch preview. If the session is on the default branch, a `merun/session-<timestamp>` branch is created; an existing non-default branch is kept.
- **Undo restores, never rewrites.** Going back restores the folder to an earlier checkpoint (or to `base`, the state the session started from) and commits that as a new checkpoint, so later iterations stay recoverable.
- **OpenSpec in the person's language:** the validator requires `SHALL`/`MUST` in every requirement and English structural headings, so project specs keep those words in English and write everything else in the person's language ("La portada SHALL mostrar…"). `openspec init --tools none` sets up a project; `config.yaml` context records the language.
- **Tunnel agent:** copied with a lockfile into the plugin's data directory and installed once per version. Diagnoses map log lines to causes (`websocket-blocked` for 426, `token-rejected`, `relay-unreachable`). A detached agent depends on the session's proxy, so it stops working once the session that started it ends; the next preview starts it again.
- **Verified end to end** with `claude --plugin-dir` in a scaffolded project: a change request in Spanish produced a checkpoint, a pushed session branch and a working private link; "go back" restored the original; "así queda perfecto" produced a valid OpenSpec change in Spanish.

## 2026-12-07 — Publishing

- **Versions per project from Git tags:** tags are `v<semver>` for a project at the repository root and `<folder>@v<semver>` in a monorepo subfolder, so several projects in one repository version independently. The last version is read with `git ls-remote --tags`; the first publication is 1.0.0. Tags are created by the GitHub releases API, never pushed.
- **Bump rule** (`release.mjs`): minor when a pending change adds requirements, patch otherwise, major only with `--major` after the person agrees.
- **Release prepare happens on the session branch before the merge** (archive the OpenSpec changes, changelog entry, commit), so `main` receives the archived specs and the changelog together with the change. The GitHub release is created after production is verified, pointing at the merge commit.
- **The production URL is stored in `.merun/project.json`** (`productionUrl`), written by `init` from the site URL, so skills do not parse stack-specific config.
- **Rollback restores an earlier tag's files on a fresh branch from the default branch, keeping `CHANGELOG.md` and `openspec/changes/archive/`**, then goes through the normal publish pipeline as a patch release. History and the record of changes are never lost.

## 2026-12-07 — Start, doctor and ask

- **Adopt keeps everything the person owns.** `adopt.mjs` checks the profile's requirements (`astro` for static-astro), writes `.merun/` (production URL, content folders, tunnel URL), appends the import to the existing instructions file and merges the plugin check into `.claude/settings.json`. Removing stack conventions from the project's own rules needs the person's agreement.
- **Content folders are per project** (`content` in `.merun/project.json`): the yearbook uses `proyectos/`, new projects `content/`. The profile standards refer to that setting instead of a fixed folder.
- **Profile version 0.2.0** (standards changed). The doctor refreshes `.merun/profile.md` and `profileVersion` on its own, since they are managed files.
- **Doctor probes wildcards with a random subdomain** (`merun-probe-<hex>.<suffix>`). Probing the production host gave a false positive, because exact hosts can be allowed one by one.
- **Change `session-environment` implemented and archived.**
- **Verified on the yearbook** (branch only, nothing published): "Quiero empezar a mantener este anuario con merun-code" produced `.merun/`, four accurate capability specs in Spanish, a changelog, pinned OpenSpec and passing checks, and left the existing rules intact. The first run named the branch and pull request in its reply; the start skill now carries the no-git-vocabulary rule itself, since the session hook only applies once a project exists.

## 2026-12-07 — Releases from a workflow (change `release-workflow`)

- **Finding:** publishing the yearbook's 1.0.0 from a cloud session merged and deployed fine, but `POST /releases` returned 403 ("Creating, editing, or deleting releases is not permitted for this session type"). Creating the tag through the refs API was also refused by the session's permission checks, and was not worked around.
- **Decision:** a release workflow in each project (`.github/workflows/merun-release[-<folder>].yml` at the repository root, so it works for monorepo subfolders) runs on pushes to the default branch that touch the project's changelog. With the repository's own `GITHUB_TOKEN` (`permissions: contents: write`) it creates a tag and release for every changelog version without one, on the commit that introduced it. No token for the person to create; organizations that cap workflow permissions need "Read and write" enabled once.
  - Discarded: manual releases (breaks the black box every time); a permission rule in the template (the release block is platform-side, project permission rules only apply once the folder is trusted, and a tag alone has no notes).
- **static-astro 0.3.0** adds the workflow; `doctor --fix` installs it in existing projects.

## 2026-12-07 — Yearbook maintained through merun-code (Phase 2 exit)

Every step ran in real Claude Code sessions with the plugin, from plain requests in Spanish:

| Step | Request | Result |
|---|---|---|
| Adopt | "Quiero empezar a mantener este anuario con merun-code" | `.merun/`, four capability specs in Spanish, changelog, pinned OpenSpec |
| Publish 1.0.0 | "Publicá el anuario con lo que preparamos" | merged, deployed and verified; release blocked by the session (fixed by the release workflow) |
| Publish 1.1.0 | release workflow added | releases v1.0.0 (backfilled) and v1.1.0 created by the workflow |
| Publish 1.2.0 | invisible `<meta name="generator">` | live, verified on all pages |
| Rollback | "Volvé el sitio a la versión anterior a la última publicación" | 1.2.1 restores 1.1.0's files, keeps the changelog and archived changes; tag in production removed |

Findings fixed afterwards: one final summary came out in English (the session hook now says to always answer in the person's language), and a duplicated Cloudflare check entry stuck "in progress" delayed each publish by about 8 minutes (publish now groups Workers Builds runs by build ID). The rollback took about 10 minutes end to end, almost all of it waiting on checks and the build.

## 2026-12-07 — npm package

- **One package at the repository root**, `merun-code`, versioned together with the plugin (a test keeps `package.json` and `plugin.json` equal). It ships `cli/` and the whole `plugin/` and has no runtime dependencies; the tunnel agent installs its own into the data directory (`$XDG_DATA_HOME/merun-code`, or `MERUN_DATA_DIR`).
- **CLI scope:** `doctor`, `init`, `adopt`, `tunnel` and `install-plugin` (wraps `claude plugin install merun --marketplace merunga/merun-code`). It targets people and sessions that already have Node; non-technical people use Claude Code and the plugin.
- **Publishing:** trusted publishing from `.github/workflows/publish.yml` on pushes to `main` that change `package.json`, only when that version is not on npm; Node 24 for npm 11. The first version is published by hand with 2FA, as trusted publishing needs an existing package.
- **Found by testing the packed tarball with `npx`:** the template copy filter excluded every path containing `node_modules`, which includes the installed package itself, so nothing was copied; and npm drops `.gitignore` files from packages. Both fixed and covered by tests.
- **First publication:** `merun-code@0.1.0` published by hand on 2026-12-07 (npm required 2FA on the account). npm left a `0.0.0-stage` placeholder version from the staged publish; `latest` points to 0.1.0. Trusted publishing for `publish.yml` is configured next on npmjs.com.

## 2026-12-07 — Phase 3: starting from scratch and changing owners

- **Greenfield through the profile's Deploy to Cloudflare button**, pointing at `plugin/profiles/static-astro/template` in this public repository (no separate template repository). The button creates the repository in the person's GitHub, the Worker and the Workers Builds connection. A session attached to the new repository then runs `finish`, which keeps the name chosen in the button flow and writes `.merun/`, the release workflow and the person's first content.
- **Never assume missing accounts.** `start` asks whether the person already has GitHub and Cloudflare accounts and skips what exists.
- **Projects that change owner** (a handed-over or forked site, like the yearbook moving to its original owner's repository): `.merun/project.json` records `repository`. The doctor flags a mismatch, or a production URL on another Workers subdomain, and `rehome` points the site and `.merun/` at the new owner's address, dropping the previous owner's tunnel.
- **Profile settings by pattern** (`settings` in `profile.json`: name, site, language) replace fixed placeholders, so they can be read and changed after creation.
- **No Cloudflare API token for projects:** previews come from GitHub check runs and deploys from Workers Builds. The token is only needed later, to deploy a person's tunnel relay (Phase 4).
- **Illustrated guides** in `docs/guides/<lang>/` for steps only a person can do; screenshots are captured during the first run with a real person, since the screens need signed-in accounts.

## 2026-12-08 — Media pipeline (work in progress)

Status: the script and its wiring are merged and tested; no skill uses them yet. Built from the findings in `docs/research/media-and-sessions.md`.

**Done**
- **A script in each project, not in the plugin** (`scripts/media.mjs`, `npm run media`), so it runs the same in a cloud session and on the person's computer with only the project's own dependencies. `adopt` copies it into existing projects, adds the npm script and asks for `heic-decode`. Contract command: `commands.media`. Profile `static-astro` 0.5.0.
- **`measure`:** counts files and bytes by kind, reports the largest, and classifies the job:
  - `here`
  - `here-slow`: over 2 GB, work in batches
  - `computer`: over 10 GB or over 1 GB of video

  Thresholds are first guesses, to tune with real material.
- **`convert`:**
  - HEIC goes through `heic-decode`, because prebuilt sharp cannot read iPhone HEVC photos (tested); other images go straight to sharp with `autoOrient`.
  - Output is WebP with all metadata dropped, and the original dimensions unless `--max` is given.
  - Names are stable: a slug plus a short hash of the source, or a numbered sequence (`--sequence foto` gives `foto-01.webp`) for projects like the yearbook.
- **`verify`:** fails if any image in a folder still carries EXIF, XMP or IPTC.
- **Source folder:** `sources/` by default, recorded as `sources` in `.merun/project.json`. A machine-specific absolute path goes in a git-ignored `.merun/local.json`. Both are added to `.gitignore`. Existing projects keep their own folder (the yearbook: `insumos/`).

**Pending**
- A person-facing `media` skill: where the material is (Drive, computer, phone), measure, decide where to work, choose, convert, verify, preview.
- The page to choose photos from the phone (thumbnails behind the preview link, `selection.json`).
- Videos (short clips compressed, long ones embedded) and small batches from the phone without a computer.
- `doctor` installing what a computer needs, plus the `prepare-computer` guide, tested on Windows and macOS.
