# Releases created by a workflow in the project

## Why

Publishing the yearbook's first version showed that cloud sessions cannot create, edit or delete GitHub releases ("not permitted for this session type"), and tag pushes are blocked too. The site went live, but its version was not recorded on GitHub, which rollback and version planning rely on.

## What changes

For the person:
- Every publication still appears as a numbered version on GitHub, with its notes, whatever device or session published it. Nothing to configure: no token is needed.

Technically:
- architecture: sessions no longer create releases. Each project has a release workflow at the repository root, written by `init`, `adopt` and the doctor. On every push to the default branch that touches the project's changelog, it uses the repository's own `GITHUB_TOKEN` to create a tag and a release for each changelog version that has no tag yet, which also backfills versions published before the workflow existed.
