# Roadmap

Each phase ends with something a person can try. Phases are ordered by dependency; dates are not committed.

## Phase 0 — Plan (done)

- Specs of merun-code itself in `openspec/specs/`.
- Decision log (`docs/decisions.md`) and onboarding research questions (`docs/research/onboarding.md`).
- Publish this repository on GitHub (`merunga/merun-code`) once the plan is reviewed.

## Phase 1 — Pilot: yearbook on the first static profile (done)

Migrate [flexible-yearbook](https://github.com/merunga/flexible-yearbook) on a separate branch to validate the first static profile. The pilot decides:

- Framework (Astro is the leading candidate; the yearbook's custom generator is the baseline to compare against).
- Components, styling and the rest of the tooling (tests, link checks, image pipeline, content validation).
- The profile contract: the commands and files the skills rely on (install, dev, build, check, deploy).

Exit criteria: the yearbook builds and deploys from the new profile with feature parity, and the comparison with the current generator is written down in `docs/decisions.md`.

## Phase 2 — Plugin core (done)

- Plugin skeleton and marketplace manifest in this repository (`/merun:*`).
- Profile mechanism and the first static profile extracted from the pilot.
- Profile standards: each profile ships a standards document that setup writes to `.merun/profile.md` and the project's `CLAUDE.md` imports, kept separate from the project's own rules (change `profile-standards`).
- Session environment: each project declares in `.merun/environment.json` the hosts, variables, secrets and setup script a cloud session needs; the doctor checks the session against it (change `session-environment`).
- Person-facing skills: `start`, `preview`, `publish`, `undo`, `rollback`, `changelog`, `ask`, `help`.
- Internal skills: `doctor`, `spec`, `check`, `release`, `tunnel`.
- Inverted change flow with OpenSpec (pinned CLI), releases and changelog.
- npm package `merun-code`: package setup (`package.json`, entry point, files, provenance) and publication to npm through a GitHub Actions release workflow, versioned together with the plugin. Proposed scope: `npx merun-code` bootstraps a machine or project (installs/enables the plugin, runs the doctor, creates or adopts a project) so a session can start without prior setup.

Exit criteria: the yearbook is maintained through merun-code end to end, including a rollback drill.

## Phase 3 — Onboarding and adoption

- Greenfield setup with guided account creation and connections, informed by the onboarding research.
- Adopting an existing repository, including a subfolder of a monorepo.
- `doctor` installs what a computer needs for local work (Node, git, GitHub sign-in) by itself, with an illustrated `prepare-computer` guide as fallback, tested on Windows and macOS. Asked only when the person brings heavy material, never during onboarding.
- Media pipeline: measure, convert (HEIC/JPEG to WebP, oriented, no metadata) and verify, in the cloud or on the person's computer; a page to choose photos from the phone.
- Heavy source material (Drive, local folders), media pipeline, and moving work between the person's computer and cloud sessions (`docs/research/media-and-sessions.md`).

Exit criteria: a non-technical person creates and publishes a site from zero, on their own accounts, from a phone.

## Phase 4 — Multi-session tunnel

- One relay per person with parallel session previews and independent access credentials.
- Replace the yearbook's single-tunnel relay.
- Agent over plain HTTPS requests instead of WebSocket, so its token can be a network secret (change `tunnel-plain-https`).

## Phase 5 — Domains

- Custom domains for production, and possibly for branch and session previews (Workers preview URLs only exist on `workers.dev`; a wildcard routing Worker may be needed).
- Choice between a shared root domain with subdomains and a domain per project.

## Later

- Additional static profiles and non-static profiles (server functions, data).
- Umbrella name and landing page.
