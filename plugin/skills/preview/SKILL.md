---
name: preview
description: Show the person how their website looks right now, on a private link that works on a phone. Use when they ask to see the site or a change ("show me how it looks", "mostrame cómo queda", "preview"), and after every change you make to a merun-code project.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/tunnel.mjs" *)
---

# Preview

Talk to the person only about their site: never mention git, branches, commits, servers or tunnels unless they ask. Use their language.

1. **Project.** Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs"` from the working directory. Use its `root`, `commands` and `port.default` (or `PORT` if set). Run every project command from `root`.
2. **Fast checks.** If `root/node_modules` is missing, run `commands.install`. Run `commands.check`. If it fails because of the current change, fix it and run it again. If you cannot fix it, tell the person what is not working yet before showing anything.
3. **Checkpoint.** Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" save --project "<root>" --message "<one line describing this iteration, in the person's language>"`. This keeps every iteration recoverable for undo. Do not mention it.
4. **Local server.** Run `commands.dev.status`. If no server is running, run `PORT=<port> commands.dev.start`. Check that `http://127.0.0.1:<port>/` answers. On failure, read `commands.dev.logs`.
5. **Private link.** Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/tunnel.mjs" start --project "<root>" --data "${CLAUDE_PLUGIN_DATA}" --port <port>`.
   - `connected` or `running`: if `TUNNEL_ACCESS_TOKEN` is set, verify the page through the link with the cookie `__tunnel=<url-encoded token>` without printing the token. Share the link, remind them it asks for their access key, and that they need to refresh the page to see new changes.
   - `missing-url` or `missing-token`: the private link is not set up. Use step 6, and explain in one sentence what is missing (see the `tunnel` skill for the exact setup steps).
   - `websocket-blocked`: the tunnel token is stored as a network secret, which breaks the connection. Ask the person to move it to an environment variable (steps in the `tunnel` skill) and use step 6 meanwhile.
   - `relay-unreachable` or `token-rejected`: name the problem in plain words and use step 6.
6. **Fallback: published preview of the session.** The checkpoint pushed the session's work. Find the deploy check for that commit: `gh api "repos/<owner>/<repo>/commits/<sha>/check-runs?filter=all&per_page=100"`, the run whose name starts with `Workers Builds`. Wait for it (up to 10 minutes; if the same build ID appears twice in `details_url`, the most recent state counts). Its `details_url` contains `/previews/<slug>/builds/`; the link is `https://<slug>-<production host>/`, where the production host comes from `site` in the project's Astro config or the deploy config. Check that it answers, then share it. Tell the person this link takes a few minutes per change.

Only share `localhost` if the person explicitly asks for it.
