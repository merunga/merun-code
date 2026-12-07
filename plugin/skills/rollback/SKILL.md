---
name: rollback
description: Put the live website back to an earlier published version. Use when the person asks to go back to a previous published version or says production is broken ("volvé a la versión de ayer", "se rompió el sitio", "go back to the last version").
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/release.mjs" *)
---

# Rollback

A rollback is a new publication that restores an earlier version's files. It never rewrites history and never restores a Cloudflare version directly: the next publication would undo that.

1. `node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs"`: use `root`, `github` and `tagPrefix`.
2. List the published versions with `gh api "repos/<owner>/<repo>/releases?per_page=30"`, keeping only tags that start with `tagPrefix`. Work out which one the person means; "the previous one" is the one before the latest. If it is ambiguous, show the candidates (version, date, one line) and ask.
3. **Confirm**, in plain words: which version comes back, what will disappear (from the changelog entries in between), and that it will be saved as a new version. Production is urgent, so keep it short. If the session has unpublished work, say it stays saved and is not included.
4. **Start a clean session branch.**
   1. In `root`, save pending work with `node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" save` if there is any.
   2. Run `git fetch origin <default branch> --tags`, then `git switch -c merun/rollback-<version> origin/<default branch>`.
5. **Restore** with `node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" restore --project "<root>" --to <tag> --keep CHANGELOG.md --keep openspec/changes/archive --message "<Volver a la versión X, in the person's language>"`. The changelog and the history of changes stay; the site, its content and its specs go back.
6. **Publish** through the `publish` skill with priority. Skip the confirmation already given and skip `spec`. The `release` prepare step uses a patch bump; its changelog entry says the site went back to version X and why.
7. Tell the person which version is live now, and that the versions in between are kept and can be brought back.
