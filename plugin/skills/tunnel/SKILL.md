---
name: tunnel
description: Start, check or stop the private preview link (preview tunnel) for a merun-code project, and explain how to set it up. Internal step used by preview; also when the person asks about the preview link or access key.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/tunnel.mjs" *)
---

# Tunnel

- Start: `node "${CLAUDE_PLUGIN_ROOT}/scripts/tunnel.mjs" start --project "<root>" --data "${CLAUDE_PLUGIN_DATA}" --port <port>`. Status and stop take the same arguments. The agent stops by itself after 10 minutes without visits; start it again when needed.
- The relay URL comes from `TUNNEL_URL` or `tunnel.url` in the project's `.merun/project.json`. The agent needs `TUNNEL_AGENT_TOKEN`. Visitors need the access key (`TUNNEL_ACCESS_TOKEN` on the relay).

## Setup steps to give the person (cloud sessions)

Never ask for the token in the chat. Tell them, in their language:

1. Open the environment menu in the session's title bar, choose the environment, then **Edit**.
2. Under **Allowed domains**, add the relay's host (for example `my-preview.<account>.workers.dev`).
3. Under **Environment variables**, add `TUNNEL_AGENT_TOKEN=` followed by the agent token. Say that anyone using that environment can read it.
4. If there is a **network secret** for the relay host, delete it: the session's proxy then drops the connection upgrade the tunnel needs.
5. Save. Variables apply when a session starts or resumes, so a new session may be needed.

If the person has no relay yet, say that the private link is not set up for this project and use the published preview fallback described in the `preview` skill.
