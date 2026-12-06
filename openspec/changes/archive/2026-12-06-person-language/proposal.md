# Everything in the person's project speaks their language

## Why

The specs only required a project's specs, proposals and changelog to be in the person's language. Conversations, commit messages, pull requests and release notes were not covered, so a Spanish-speaking person could find English commits and releases in their own GitHub.

## What changes

For the person:
- Claude talks to them in the language they use, and everything they may find in their GitHub (commits, pull requests, releases, changelog, specs) is written in that same language.

Technically:
- change-flow: the "Project specs in the person's language" requirement becomes "Project artifacts in the person's language" and lists every artifact. Code identifiers and code comments follow the project's existing convention. merun-code's own repository stays in English (CLAUDE.md).
