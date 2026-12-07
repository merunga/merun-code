---
name: publish
description: Publish the person's changes to their real website, as a new numbered version with a changelog entry. Use only when the person explicitly asks to publish ("publish it", "publicalo", "subilo"), and always confirm first.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/release.mjs" *)
---

# Publish

Publishing is always the person's decision. Show only progress in plain words in their language (every message, including the final summary), and at the end the link to the live site. Never mention branches, pull requests, merges or tags unless they ask. Use only `gh api` (REST) for GitHub: cloud sessions block `gh pr`, tag pushes and branch deletion.

1. **Project.** `node "${CLAUDE_PLUGIN_ROOT}/scripts/project.mjs"`: use `root`, `commands`, `github`, `productionUrl` and `tagPrefix`. If `github` is null, explain that the project is not connected to GitHub yet and stop.
2. **Settle.** Save pending work with `node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" save --project "<root>" --message "<summary>"`. If the session's changes have no OpenSpec change yet in `openspec/changes/`, run the `spec` skill first. If there is nothing to publish (`checkpoint.mjs list` returns no iterations), say so and stop.
3. **Confirm.** Summarize what will go live in two or three plain lines, from the pending changes' proposals, and ask for confirmation. Continue only after an explicit yes.
4. **Integrate.** In `root`: `git fetch origin <default branch>` and `git merge --no-edit origin/<default branch>`. If another session published meanwhile and the merge conflicts:
   - Resolve what is mechanical yourself, and ask only about real contradictions ("this session made the title blue, the other made it green: which one?").
   - Then show a preview (`preview` skill) and say what to check before publishing.
   Explain the first conflict in one sentence and offer `help`.
5. **Release.** Run the `release` skill (prepare step): it computes the version, archives the changes and writes the changelog entry.
6. **Checks.** Run the `check` skill. If something fails and you cannot fix it, stop: production stays untouched. Explain what is blocking.
7. **Ship.**
   1. Push with `node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.mjs" save`, or with `git push` if nothing is left to save.
   2. Find an open pull request from the session branch to the default branch with `gh api "repos/<owner>/<repo>/pulls?head=<owner>:<branch>&state=open"`. Otherwise create one with `gh api repos/<owner>/<repo>/pulls -f base=<default> -f head=<branch> -f title=... -f body=...`, with title and body in the person's language (the changelog entry).
   3. Wait for every check on the head commit: `gh api "repos/<owner>/<repo>/commits/<sha>/check-runs?filter=all&per_page=100"`, polling every minute for up to 15 minutes. All must succeed or be skipped. Cloudflare sometimes reports the same build twice and leaves one entry "in progress" forever: group `Workers Builds` runs by the build ID in their `details_url` and use the most recent state of each build, so a finished build counts as finished. If one fails, try to fix it, push and wait again; if you cannot, stop and explain.
   4. Merge with `gh api -X PUT repos/<owner>/<repo>/pulls/<n>/merge -f merge_method=merge -f sha=<head sha>`.
8. **Verify production.**
   1. Wait for the `Workers Builds` check of the merge commit (`merge_commit_sha` from `gh api repos/<owner>/<repo>/pulls/<n>`).
   2. Check that `productionUrl` answers and shows the change.
   3. If the build fails, say so plainly: the previous version keeps running.
9. **Release.** Run the `release` skill (publish step) with the merge commit to create the numbered version on GitHub.
10. **Close.** Share the production link and the new version number in one or two lines. Then, in `root`, run `git switch <default branch>` and `git pull --ff-only`, so the next change starts fresh.
