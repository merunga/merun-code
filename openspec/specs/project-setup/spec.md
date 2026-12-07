# project-setup Specification

## Purpose

Get a person from nothing to a published project with as little friction as possible, whether they start from scratch, bring an existing repository, or add a project to a monorepo. Keep the environment healthy afterwards.
## Requirements
### Requirement: Greenfield start from a conversation

A person with Claude Code and the merun-code plugin SHALL be able to create a project by asking for it. Because cloud sessions cannot create repositories, greenfield setup SHALL use the Deploy to Cloudflare flow, which copies a profile template into the person's GitHub account, creates the Worker and connects Workers Builds. Claude SHALL prepare the link for the default profile, guide the person through each consent screen, and continue in a session attached to the new repository. On a local machine with `gh` authenticated, setup MAY create the repository directly instead.

#### Scenario: First project

- **WHEN** the person says they want to create a website and has no project yet
- **THEN** Claude gives them a Deploy to Cloudflare link for the default profile's template, explains each screen they will see, and once the repository exists continues with a working production URL and a first preview

#### Scenario: First project on a local machine

- **WHEN** the person starts a project on a local machine where `gh` is authenticated
- **THEN** setup may create the repository from the profile template directly and connect Workers Builds

### Requirement: Guided account and connection setup

When an account, credential or connection is missing, setup SHALL guide the person step by step in plain language, doing automatically everything that can be automated and giving exact instructions (where to click, what to copy) for the rest. Credentials SHALL never be printed in the conversation, committed to the repository, or stored as plain environment variables. In cloud sessions, tokens SHALL be stored as network secrets of the environment; on local machines, in the tool's own credential store.

#### Scenario: Missing Cloudflare account

- **WHEN** setup finds no usable Cloudflare credentials
- **THEN** Claude explains why an account is needed, walks the person through creating or connecting it, and resumes setup where it stopped

#### Scenario: Secret handling

- **WHEN** a token is needed in a cloud session (for example the Cloudflare API token or the tunnel agent token)
- **THEN** Claude gives a pre-filled link to create it with minimal permissions and asks the person to paste it as a network secret in the environment settings, never in the chat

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

### Requirement: Plugin availability check

Projects SHALL ship a session start hook that checks whether the merun-code plugin is available. Cloud sessions do not install plugins declared in a repository, so when the plugin is missing the session SHALL tell the person in plain language and explain how to add the merun-code marketplace once in their Claude account.

#### Scenario: Plugin missing in a cloud session

- **WHEN** a session starts on a merun-code project and the plugin is not installed
- **THEN** Claude tells the person the merun-code tools are missing and gives the one-time steps to add them

### Requirement: Profile standards installed at setup

When setup creates or adopts a project, it SHALL write `.merun/profile.md` for the chosen profile and add the `@.merun/profile.md` import to the project's agent instructions file, creating that file if it does not exist and preserving any existing content.

#### Scenario: Adopting a repository with its own agent instructions

- **WHEN** the adopted repository already has a `CLAUDE.md` or `AGENTS.md`
- **THEN** setup keeps its content as it is, adds the import, and writes `.merun/profile.md`

### Requirement: Profile standards kept current

The doctor SHALL check that `.merun/profile.md` exists, matches the project's profile and version, and is imported by the project's agent instructions file. It SHALL restore or update what is missing without asking, since the file is managed by merun-code, and SHALL NOT change the project's own rules.

#### Scenario: Outdated standards

- **WHEN** the doctor finds `.merun/profile.md` stamped with an older version than the project's profile
- **THEN** it replaces the file with the current standards and keeps the project's instructions file untouched apart from the import

### Requirement: Session environment declared in the project

Each project SHALL keep its session environment needs in `.merun/environment.json` under the project root: allowed hosts, environment variable names with non-secret values, secrets with their hosts and header, and the setup script to run when a session starts fresh. The declaration SHALL combine the profile's needs with the project's own and SHALL never contain secret values. Setup SHALL write it when creating or adopting a project and update it when the project's needs change.

#### Scenario: Project with a preview tunnel

- **WHEN** a project uses the person's preview tunnel
- **THEN** its declaration lists the relay host and the agent token secret (name, host and header), without the token itself

#### Scenario: Several projects in one repository

- **WHEN** a repository contains two merun-code projects
- **THEN** each one has its own declaration, and a session working on both needs what either one declares

### Requirement: Session checked against the declaration

The doctor SHALL compare the current session with the project's `.merun/environment.json`. For missing exact hosts, variables or a missing setup script it SHALL propose the change through the environment's approval flow. For what the session cannot change itself (wildcard hosts and secrets) it SHALL give the person the exact steps in the environment settings, naming each host, secret and header. It SHALL never ask for a secret value in the conversation.

#### Scenario: Branch previews blocked

- **WHEN** the declaration lists `*.merunga.workers.dev` and the session's allowlist does not cover it
- **THEN** the doctor explains in one sentence why previews need it and gives the steps to add that wildcard in the environment settings

#### Scenario: Missing exact host

- **WHEN** the declaration lists `api.cloudflare.com` and the session blocks it
- **THEN** the doctor proposes adding that host and the person approves it in one tap

