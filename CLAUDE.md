# CLAUDE.md

Instructions for agents working **on merun-code itself** (the plugin, profiles and tunnel). Instructions for agents working on projects *built with* merun-code ship inside each profile template.

## What this is

merun-code lets non-technical people build and publish websites by talking to Claude Code. It is a Claude Code plugin (namespace `merun`, skills invoked as `/merun:<skill>`), stack profiles (template + contract per stack; static first), and a preview tunnel Worker. Read `README.md` and `docs/decisions.md` before proposing changes.

## Source of truth

- `openspec/specs/` holds the current behavior of merun-code. Read the relevant spec before changing anything.
- Significant changes go through an OpenSpec change in `openspec/changes/<name>/` (proposal, tasks, spec deltas) and are archived when merged.
- Validate with `npx @fission-ai/openspec validate --all` before committing spec changes.

## Rules

- **English** for everything in this repository: code, specs, docs, skills, commit messages. Projects built with merun-code keep *their* specs in the language of the person using them. Exception: person-facing guides in `docs/guides/<lang>/`, one folder per language, English first.
- **No "Claude" in product names.** The product is merun-code; it is not affiliated with Anthropic.
- **Minimal dependencies.** Node is required; everything else is pinned per project (`devDependencies`, run with `npx`). No global installs besides Node, git and `gh`.
- **Profile-agnostic skills.** Stack-specific steps (install, dev, build, check, deploy) live in the profile contract, never inside a skill.
- **Monorepo-safe.** Never assume the project root is the repository root. Every path, command and config must work when the project lives in a subfolder.
- **Person-facing text is plain language.** Skills never expose git, PR, branch or spec vocabulary to the person unless asked; the `help` skill explains terms when they come up.
- **Update `CHANGELOG.md`** under `Unreleased` with every user-visible change.

## Status

Phase 2 (plugin core). See `docs/roadmap.md`. Test with `npm test`, `npm run specs` and `npm run validate`.
