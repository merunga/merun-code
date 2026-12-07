---
name: doctor
description: Check that this session can work on the project (tools, accounts, project files, network access, preview credentials) and fix what can be fixed. Use at the start of work on a project, when something environmental fails (blocked host, missing token, outdated project files), or when the person asks whether everything is set up.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/doctor.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *)
---

# Doctor

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/doctor.mjs" --fix`. It returns:

- `tools`: node 22 or newer, git, `gh`, and whether `gh` can reach GitHub
- `project`: the managed files. With `--fix` it refreshes outdated profile standards and the `CLAUDE.md` import, since merun-code owns those.
- `environment`: what `.merun/environment.json` declares, compared with this session: environment variables, hosts probed through the network, and secrets (which cannot be read)

Act on each failing item, most blocking first. Tell the person only what needs them, in their language, one step at a time:

- **Missing tool on a local machine:** say in one sentence what it is for, offer to install it, and verify afterwards.
  - Node: `winget install -e --id OpenJS.NodeJS.LTS` on Windows, the official installer on macOS
  - git: `winget install --id Git.Git -e`, or `xcode-select --install`
  - gh: `winget install --id GitHub.cli` or `brew install gh`
- **`gh` not authenticated:** locally, `gh auth login`. In a cloud session, GitHub access comes from the session itself: if it fails, say the repository may not be connected to Claude's GitHub access.
- **Blocked exact host:** if a tool to edit this session's environment is available, propose adding exactly that host with it, so the person approves it in one tap. Otherwise give the steps: environment menu in the session's title bar › Edit › Allowed domains › add the host.
- **Blocked wildcard host** (for example `*.<account>.workers.dev`, needed for previews): only the person can add wildcards. Give the same steps with the wildcard and say in one sentence why previews need it.
- **Missing environment variable** (for example `TUNNEL_AGENT_TOKEN`): give the steps from the `tunnel` skill. Never ask for the value in the chat.
- **Secrets:** check them by calling the API they unlock (for Cloudflare, `curl -s https://api.cloudflare.com/client/v4/user/tokens/verify`). If the call is not authorized, give the steps: environment menu › Edit › Network secrets › Add secret, with the host and header from the declaration.
- **No production URL or GitHub repository:** setup is incomplete; offer the `start` skill.

Finish with one line: ready to work, or the one thing still pending.
