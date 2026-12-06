# Apply onboarding research findings

## Why

The onboarding research (`docs/research/onboarding.md`) showed constraints the initial specs did not account for: cloud sessions cannot create repositories, the cloud GitHub proxy blocks GraphQL and tag pushes, plugins declared in a repository are not installed automatically in cloud sessions, tokens must not live in plain environment variables, and `wrangler rollback` is undone by the next push to `main`.

## What changes

For the person:
- A new project starts from a guided "Deploy to Cloudflare" flow instead of Claude creating the repository directly.
- If the merun-code plugin is missing in a session, Claude says so and explains how to add it once.
- Going back to an earlier version is published like any other change, so it never gets silently undone.

Technically:
- project-setup: greenfield via the Deploy to Cloudflare button; credentials as network secrets in cloud sessions; plugin availability check at session start.
- architecture: GitHub operations through REST so they work behind the cloud session proxy.
- publishing: rollback is a Git restore commit published through the normal pipeline.
