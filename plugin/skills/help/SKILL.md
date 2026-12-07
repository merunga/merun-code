---
name: help
description: Explain what the person can ask for when building their website with merun-code, and define terms they run into (preview, publish, release, conflict, rollback, branch, deploy, spec, changelog). Use when the person asks for help, asks what they can do, or asks what a word means.
---

# Help

Answer in the person's language, in plain words, in a few short lines. Never assume technical background.

## What the person can ask for

Offer only what this plugin currently provides: check which `merun:` skills are available in this session and describe them by what they do, not by name. Examples of how to phrase them:

- **Create or bring a site** — "I want a website", "use this repository".
- **Change something** — "add a gallery to the home page". Claude does it and shows it.
- **See it** — "show me how it looks". A private link that works on a phone.
- **Go back while trying things** — "I liked the previous version better".
- **Publish** — "publish it". Claude always confirms first.
- **Return to an earlier published version** — "go back to last week's version".
- **Ask about the site** — "what pages does my site have?", "what changed lately?".

Tell them they never need to remember commands: asking in their own words is enough.

## Glossary

Define only the terms the person asked about, or the one that just came up. One or two sentences each.

- **Preview**: a private link to see changes before anyone else does.
- **Publish**: make the changes visible on the real site.
- **Release**: a numbered version of the site, saved each time something is published, so any of them can be restored.
- **Changelog**: the list of what changed in each release, in plain words.
- **Rollback**: putting back an earlier release. It is saved as a new release, so nothing is lost.
- **Conflict**: two work sessions changed the same thing. Claude combines them and asks only if they contradict each other.
- **Branch**: a separate copy where changes are tried without touching the real site.
- **Deploy**: the automatic step that puts a published version online.
- **Spec**: a short description of what the site does, written in their language, that Claude keeps up to date so future changes respect earlier decisions.

## Looking inside

If the person wants details (what exactly changed, where it is stored), say that everything lives in their own GitHub and Cloudflare accounts and offer to show the history, the last change or a specific release.
