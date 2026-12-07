# merun-code

Build and publish websites by talking to Claude Code — no technical background needed.

> **100% AI-generated.** All the code, specs and documentation in this repository were written by an AI coding agent (Claude Code, by Anthropic), directed by a human.

> **Status: early development.** The plugin, its skills and the first profile (`static-astro`) work end to end; see `docs/roadmap.md` for what comes next.

## Install

In Claude Code (2.1.275 or later):

```
/plugin install merun --marketplace merunga/merun-code
```

For cloud sessions (web and phone), add the plugin to your Claude account at [claude.ai/customize/plugins](https://claude.ai/customize/plugins).

With Node 22 or newer, the `merun-code` CLI can also prepare a machine or a project:

```bash
npx merun-code install-plugin          # install the plugin in Claude Code
npx merun-code init --dir my-site --name my-site --lang es
npx merun-code adopt --site https://my-site.example.workers.dev --content content/
npx merun-code doctor --fix            # tools, project files, session access
npx merun-code tunnel start            # private preview link (needs a relay)
```

## The idea

People describe what they want ("add a gallery to the home page"), see it right away in a live preview, and publish it when they are happy. Everything technical — branches, commits, pull requests, specs, reviews, releases — happens behind the scenes. Anyone who wants to look inside can: every step leaves a trace in the person's own GitHub and Cloudflare accounts.

merun-code is a [Claude Code](https://code.claude.com) plugin plus project templates (stack profiles). It starts with static websites and is designed to support other stacks, including several static ones. It works in Claude Code cloud sessions (web and phone) and on a local machine.

## How it works

1. **Prototype.** Ask for a change. Claude applies it and shows a preview within seconds. Iterate or undo freely.
2. **Settle.** When you say it looks right, Claude records what changed as a spec, in your language, and runs the checks.
3. **Publish.** Say "publish". Claude asks for confirmation, then ships it as a versioned release with a changelog entry. Any earlier release can be restored.

## What's in this repository

| Path | Contents |
|---|---|
| `cli/` | The `merun-code` command published to npm (wraps the plugin's scripts) |
| `plugin/` | The `merun` Claude Code plugin: skills (`/merun:*`), hooks, scripts and stack profiles |
| `plugin/profiles/` | One folder per stack profile: `template/`, `profile.json` (contract), `standards.md`, `environment.json` |
| `.claude-plugin/marketplace.json` | Marketplace manifest that points to `plugin/` |
| `openspec/` | The specs of merun-code itself ([OpenSpec](https://github.com/Fission-AI/OpenSpec) format) |
| `docs/roadmap.md` | Phases and what each one delivers |
| `docs/decisions.md` | Decisions taken and alternatives discarded |
| `docs/research/` | Open questions under investigation (onboarding, heavy media and sessions) |

Planned: `tunnel/` (preview relay Worker).

## Development

```bash
npm ci
npm test            # unit tests (node:test)
npm run test:profiles  # scaffold each profile, install, build and check (slow)
npm run specs       # OpenSpec validation
npm run validate    # plugin and marketplace validation (needs the claude CLI)
claude --plugin-dir ./plugin   # try the plugin in a session
```

## Releasing

The npm package and the plugin share one version (`package.json` and `plugin/.claude-plugin/plugin.json`; a test keeps them equal). Bump both and merge to `main`: `.github/workflows/publish.yml` publishes to npm with trusted publishing (no stored token, provenance included) when that version is not on npm yet. The very first version is published by hand (`npm publish --access public` with 2FA), then the trusted publisher is configured on npmjs.com for this repository and workflow.

## Principles

- **Black box by default, glass box on request.**
- **The person owns everything**: their GitHub account, their Cloudflare account, their domain.
- **Publishing is always an explicit act** of the person.
- **Lightweight spec-driven development**, inferred from what was built rather than written up front.
- **Works anywhere a project lives**: a new repository, an existing one, or a folder inside a monorepo.

## Origin

merun-code grows out of [flexible-yearbook](https://github.com/merunga/flexible-yearbook), a static site that replaced a Lovable app and is maintained by non-technical people through Claude Code.

Not affiliated with Anthropic. Built with Claude Code: every file here is AI-generated.
