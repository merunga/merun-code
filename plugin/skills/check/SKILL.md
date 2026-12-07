---
name: check
description: Run the project's checks (build, tests and spec validation) and fix what the current change broke. Internal step used before showing a settled change or publishing; also when the person asks whether everything is fine.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *)
---

# Check

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs"` and use its `root` and `commands`. Run everything from `root`.
2. If `root/node_modules` is missing, run `commands.install`.
3. Run `commands.check`. If `root/openspec/` exists, also run `commands.specs`.
4. On failure, read the output. If the current change caused it, fix it and run the checks again. If it comes from somewhere else, leave it and report it.
5. Report to the person in one or two plain sentences, in their language: everything is fine, or what is not working and whether you fixed it. Content schema errors from the build are in English: translate them, naming the page or file and the field.
