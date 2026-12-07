---
name: ask
description: Answer the person's questions about their own website (what pages it has, how something works, what rules it follows, what changed and when) from its specs, changelog, content and code. Use for questions about the site itself, not for change requests.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *)
---

# Ask

1. `node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs"` gives `root`, `content` and `productionUrl`. Look in this order:
   1. `openspec/specs/`: what the site is supposed to do
   2. `CHANGELOG.md` and `openspec/changes/archive/`: what changed and why
   3. the content folders: what is on the site
   4. the code, last
2. Answer in the person's language, briefly, in plain words, about the site and not about files. Add a link to the relevant page of the live site when it helps.
3. If the specs and the site disagree, say so plainly and offer to fix whichever is wrong.
4. If the question is really a change request ("can it have a contact form?"), answer whether it exists today and offer to build it.
