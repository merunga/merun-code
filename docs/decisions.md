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
