# Changelog

All notable changes to merun-code are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Work in progress, not used by any skill yet: media script in the `static-astro` profile (`npm run media -- measure|convert|verify`) that converts HEIC and JPEG photos to WebP with the right orientation and no personal metadata, and a source folder (`sources/` by default) that git ignores.
- `start` covers starting from scratch with the Deploy to Cloudflare button (asking about existing GitHub and Cloudflare accounts), finishing a site created that way (`finish`), and reconnecting a project that moved to a new owner (`rehome`).
- Illustrated guides (English and Spanish) for the steps only a person can do: accounts, Deploy button, Claude's GitHub access, adding the plugin, allowed domains, connecting an existing repository.

### Changed

- Profile settings (name, site URL, language) are read and written by pattern, so they can change after a project is created. `static-astro` 0.4.0.
- Projects no longer ask for a Cloudflare API token: previews come from GitHub checks and deploys from Workers Builds.

## [0.1.1] — 2026-12-07

### Changed

- First version published to npm by the release workflow with trusted publishing (no functional changes).

## [0.1.0] — 2026-12-07

### Fixed

- Creating a project from the npm package copied nothing (the template filter matched the package's own `node_modules` path), and the template's `.gitignore` was dropped by npm; it now ships as `gitignore` and is renamed on copy.
- Replies always use the person's language, including progress updates and final summaries.
- Publishing no longer waits on a duplicated Cloudflare build entry that stays "in progress".

### Added

- npm package `merun-code` (0.1.0 on npm) with a CLI (`doctor`, `init`, `adopt`, `tunnel`, `install-plugin`) and a publish workflow with trusted publishing.
- Release workflow in each project: GitHub Actions creates the tag and release for every changelog version, because cloud sessions cannot create releases. No token needed.
- README notice that the repository is 100% AI-generated.
- `start` (create a project, or adopt an existing site with initial specs and changelog), `doctor` (tools, project files and the session's network and credentials against `.merun/environment.json`, refreshing managed files) and `ask` (answers about the site from its specs, changelog and content).
- Publishing skills: `publish` (confirm, integrate other sessions, checks, merge, verify production), `release` (version from the spec changes, changelog entry, GitHub release), `changelog` and `rollback` (an earlier version comes back as a new release).
- Change loop skills: `preview` (private link through the tunnel, with a published-preview fallback), `undo` (go back to any iteration before publishing), `check`, `spec` (records the settled change as an OpenSpec change in the person's language) and `tunnel`.
- First stack profile, `static-astro`: an Astro site with Markdown pages, its contract, agent standards and session needs, and a script that creates a project from it (also inside a monorepo subfolder).
- `merun` plugin skeleton with its marketplace manifest, the `help` skill and a session start hook that detects merun-code projects, including in monorepo subfolders.
- Initial plan: README, agent instructions, roadmap, decision log and onboarding research questions.
- Initial OpenSpec specs: architecture, project setup, change flow, publishing, preview tunnel and skills catalog.
- Plan for the `merun-code` npm package and its publication.
- MIT license.
- Onboarding research findings with sources and a summary of manual steps, auth approach and friction risks.
- Phase 1 pilot: decision to build the first static profile on Astro, with the comparison against the yearbook's custom generator and a draft profile contract.
- Profile standards: projects get a managed `.merun/profile.md` with their stack's conventions, loaded in every session, separate from their own rules.
- Session environment: projects declare what a cloud session needs, and Claude asks for approval or gives exact Settings steps when something is missing.
- Preview tunnel: the agent will use plain HTTPS requests so its token can be stored as a network secret.

### Changed

- Projects: conversation, commits, pull requests and releases are also written in the person's language, not only specs and changelog.
- Specs updated from the onboarding research: greenfield through Deploy to Cloudflare, network secrets, plugin availability check, REST-only GitHub operations and rollback as a Git restore commit.
