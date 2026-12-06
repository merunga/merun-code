# Research: onboarding without friction

Goal: a non-technical person goes from "I want a website" to a published site, on their own accounts, ideally from a phone in a Claude Code cloud session. Each question below should end with a finding, its source, and the resulting design choice.

## Accounts

1. What is the shortest path to create a GitHub account and a Cloudflare account? Which steps can Claude guide with exact links, and which require the person (email verification, CAPTCHA, 2FA)?
2. Does Cloudflare require a payment method for anything merun-code needs (Workers free plan, Workers Builds, custom domains)?

## Authentication in cloud sessions

3. GitHub: compare the GitHub MCP connector, `gh auth login` with device flow, and fine-grained tokens stored as environment secrets. Which works in cloud sessions, on local machines, and with the least exposure?
4. Cloudflare: `wrangler login` uses a localhost OAuth callback that does not work in cloud sessions. Compare the official Cloudflare MCP servers and scoped API tokens stored as environment secrets. Which minimal token permissions does merun-code need?
5. How are secrets provided to Claude Code cloud environments, and how can a skill ask the person to add one without the value ever passing through the conversation?
6. Which hosts must a cloud environment allow (GitHub, Cloudflare API, the person's relay, npm registry)? Can setup propose the allowlist change itself?

## Cloudflare Workers Builds

7. Can the GitHub connection of Workers Builds be created through the API, or does it require the dashboard? If manual, what is the minimum click path to document?
8. Configuring a root directory for a project inside a monorepo subfolder; building several Workers from one repository.
9. How preview deployments are named and discovered (check runs, pull request comments, API) so skills can find a branch's preview URL reliably.
10. Rollback: Workers versions and deployments (`wrangler rollback`, API) and how to keep `main` aligned afterwards.

## Plugin distribution

11. Installing the `merun` plugin from this repository's marketplace: in a cloud session, on a local machine, and declared in a project's `.claude/settings.json` so collaborators get it automatically.
12. Greenfield entry point: before a project exists, how does the person get the plugin into their first session?

13a. npm publication: trusted publishing from GitHub Actions (OIDC, provenance) vs an npm token secret; what the `merun-code` package should contain so `npx merun-code` is a useful entry point next to the plugin marketplace.

## Local machines

13. Installing Node, git and `gh` on macOS, Windows and Linux with the fewest prompts; whether a version manager is worth it for non-technical people.

## Tunnel

14. Multi-session relay design: subdomain vs path per session, per-session or per-project agent tokens, and whether Cloudflare Access (email one-time codes) is simpler than the current shared access key.
