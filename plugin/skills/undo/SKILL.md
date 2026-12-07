---
name: undo
description: Go back to an earlier version of the changes the person is still trying out, before they are published. Use when they say they preferred a previous version ("go back", "undo", "volvé a como estaba", "me gustaba más antes").
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" *)
---

# Undo while prototyping

Use the person's language and never mention git, commits or branches.

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs"` and use its `root`.
2. Save any pending work first: `node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" save --project "<root>" --message "<what the current state is>"`.
3. List the iterations: `node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" list --project "<root>"`. It returns `iterations` (newest first, each with a one-line description and a time) and `base`, the published state the session started from. To go back to how the site was before any change in this session, restore `base`.
   - No iterations: nothing has changed in this session yet. If the person wants to go back on something already published, explain in plain words that it will be a new change that restores how it was, and treat it as a normal change request.
4. Work out which iteration they mean from what they said. If two iterations fit, describe both in one line each and ask.
5. Restore it: `node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" restore --project "<root>" --to <sha> --message "<going back to: description, in the person's language>"`. Later iterations stay available, so the person can change their mind again.
6. Show the result with the `preview` skill.
