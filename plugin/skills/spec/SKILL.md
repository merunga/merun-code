---
name: spec
description: Record what was built in this session as a spec change (OpenSpec), written in the person's language, once they say the result is what they want ("perfect", "así está bien", "me encanta"). Internal step; never ask the person to write or read specs.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" *)
---

# Spec inferred on settle

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs"` and use its `root` and `commands`. Work inside `root`.
2. If `root/openspec/` does not exist, run `npx openspec init --tools none --no-animation` in `root`, then set `context` in `openspec/config.yaml` to one paragraph, in the person's language, describing the site and stating that specs are written in that language.
3. Save pending work with the `checkpoint` script, then gather what changed: `node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" list --project "<root>"` for the iterations, and `git diff <base> -- .` (run in `root`, with `base` from that output) for what changed. Use the conversation for the intent.
4. Read the current specs in `openspec/specs/` so the change extends them instead of duplicating them.
5. Write `openspec/changes/<short-kebab-name>/`:
   - `proposal.md` with `## Why` and `## What Changes`: what the person wanted and what changed, from their point of view.
   - `tasks.md`: the work done, every task checked (`- [x]`).
   - `specs/<capability>/spec.md` with `## ADDED Requirements`, `## MODIFIED Requirements` or `## REMOVED Requirements`. Each requirement states the behavior (not the code) and has at least one `#### Scenario:` with **WHEN**/**THEN**. A MODIFIED requirement repeats the full requirement.
   - Language: everything in the person's language, except OpenSpec's structural words, which the validator needs in English: section headings, `Requirement:`, `Scenario:`, `SHALL`/`MUST` in each requirement, and **WHEN**/**THEN**. Example: "La portada SHALL mostrar una galería con las fotos del proyecto."
   - Content-only changes (new text, photos, a new project in an existing collection) do not change behavior: record them in the proposal and tasks with no spec delta only if the validator accepts it; otherwise add a scenario to the requirement that covers that content.
6. Run `commands.specs` and the `check` skill. Fix what fails.
7. Save a checkpoint ("<change name> listo para publicar" in the person's language) and tell the person in one sentence that it is ready to publish whenever they want.
