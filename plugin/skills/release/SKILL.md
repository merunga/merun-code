---
name: release
description: Version, changelog entry and GitHub release for a publication. Internal step of publish and rollback; never run on its own.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/release.mjs" *)
---

# Release

All text that lands in the project (changelog, release name and notes, commit messages) is in the person's language.

## Prepare (before checks and merge)

1. `node "${CLAUDE_PLUGIN_ROOT}/scripts/release.mjs" --project "<root>"` returns:
   - `changes`: the pending OpenSpec changes
   - `previous`: the last published version, or null
   - `bump`: `first`, `minor` when requirements were added, `patch` otherwise
   - `version` and `tag`

   Pass `--major` only if the person explicitly agreed to a full redesign.
2. Archive each pending change in `root`: `npx openspec archive <name> --yes`. Then run `commands.specs`.
3. Add the entry at the top of `root/CHANGELOG.md` (below its title), creating the file if needed, with a title in the person's language such as "Novedades".
   - Heading: `## <version> — <YYYY-MM-DD>`.
   - Body: one bullet per visible change, written for the person from the proposals, without technical words.
4. Commit only the project folder with a message such as "Versión <version>".

## Publish (after the merge reached production)

The project's release workflow (`.github/workflows/merun-release*.yml` at the repository root) creates the tag and the GitHub release from the changelog when the merge reaches the default branch. Cloud sessions cannot create releases themselves, so never try. Wait for it: `gh api "repos/<owner>/<repo>/releases/tags/<url-encoded tag>"`, polling every 30 seconds for up to 5 minutes. If it does not appear, look at the workflow run (`gh api "repos/<owner>/<repo>/actions/runs?branch=<default>&per_page=5"`). A permissions error means the repository or its organization limits what workflows may do: tell the person that GitHub Actions needs permission to create releases (Settings › Actions › General › Workflow permissions › Read and write), and that the site is published anyway.
