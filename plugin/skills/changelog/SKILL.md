---
name: changelog
description: Tell the person what has changed on their site recently, version by version, with links. Use when they ask what changed, what's new, or what was published ("qué cambió", "what's new", "historial").
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *)
---

# Changelog

1. `node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs"`: use `root`, `github` and `tagPrefix`.
2. Read `root/CHANGELOG.md`. If it does not exist, nothing has been published through merun-code yet: say so in one line.
3. Answer in the person's language and at the level they asked: the last version by default, more if they ask. Each version gets one line with its date and the most important changes.
4. Offer links to the versions: `https://github.com/<owner>/<repo>/releases/tag/<tag>` (URL-encode the tag). For more detail on one change, its proposal is under `openspec/changes/archive/`.
5. Also mention changes in the current session that are not published yet (`node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" list --project "<root>"`), if there are any.
