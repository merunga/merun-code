# project-setup Specification

## Purpose

Get a person from nothing to a published project with as little friction as possible, whether they start from scratch, bring an existing repository, or add a project to a monorepo. Keep the environment healthy afterwards.

## Requirements

### Requirement: Greenfield start from a conversation

A person with Claude Code and the merun-code plugin SHALL be able to create a project by asking for it. The setup skill SHALL create the repository in the person's GitHub account from a profile template, connect it to Cloudflare Workers Builds, and publish a first version.

#### Scenario: First project

- **WHEN** the person says they want to create a website and has no project yet
- **THEN** Claude guides them through any missing account or connection, creates the repository from the default profile's template, and ends with a working production URL and a first preview

### Requirement: Guided account and connection setup

When an account, credential or connection is missing, setup SHALL guide the person step by step in plain language, doing automatically everything that can be automated and giving exact instructions (where to click, what to copy) for the rest. Credentials SHALL never be printed in the conversation or committed to the repository.

#### Scenario: Missing Cloudflare account

- **WHEN** setup finds no usable Cloudflare credentials
- **THEN** Claude explains why an account is needed, walks the person through creating or connecting it, and resumes setup where it stopped

#### Scenario: Secret handling

- **WHEN** a token is needed (for example the tunnel agent token)
- **THEN** Claude stores it as an environment secret or in the platform's credential store and never echoes its value

### Requirement: Adopt an existing repository

merun-code SHALL be able to adopt an existing repository: add the project configuration, connect deployment and previews, and infer initial specs from what already exists, without rewriting the existing site unless the person asks.

#### Scenario: Adopting a site

- **WHEN** the person asks to use merun-code on an existing repository
- **THEN** Claude adds the merun-code configuration, writes initial specs describing the current behavior, connects Workers Builds, and shows a preview of the unchanged site

### Requirement: Install into a monorepo subfolder

Setup SHALL support creating or adopting a project inside a subfolder of an existing repository, configuring the build root, specs and deploy for that subfolder only.

#### Scenario: New project inside a monorepo

- **WHEN** the person asks to add a website at `apps/site/` in an existing repository
- **THEN** Claude creates the project in that folder from a profile template and configures Workers Builds with `apps/site/` as its root directory

### Requirement: Environment health check

A doctor skill SHALL verify that the environment can run the project: Node, git and `gh` installed; GitHub and Cloudflare reachable and authenticated; tunnel credentials available; network allowlists permitting the needed hosts. On a local machine it SHALL offer to install what is missing.

#### Scenario: Node missing on a local machine

- **WHEN** the doctor runs on a local machine without Node
- **THEN** it explains what Node is for in one sentence, offers to install it, and verifies the installation

#### Scenario: Blocked host in a cloud session

- **WHEN** a required host is blocked by the cloud session's network policy
- **THEN** the doctor names the host and how to allow it, instead of failing with a raw error

### Requirement: Pinned project tooling

Project tooling other than Node, git and `gh` (for example the OpenSpec CLI and Wrangler) SHALL be declared as pinned `devDependencies` of the project and run through `npx`. Setup SHALL NOT install global packages.

#### Scenario: Running the spec validator

- **WHEN** a skill validates specs
- **THEN** it runs the project's pinned OpenSpec CLI, so every session uses the same version
