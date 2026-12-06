# architecture Specification

## Purpose

Define the building blocks of a merun-code project and how they fit together: a GitHub repository as the source of truth, Cloudflare Workers for production and previews, a per-person preview tunnel, and the merun-code plugin driving it all from Claude Code.
## Requirements
### Requirement: Repository is the source of truth

Every merun-code project SHALL live in a GitHub repository owned by the person. The default branch (`main`) SHALL always reflect what is in production, and every change SHALL reach it through a pull request.

#### Scenario: A change is published

- **WHEN** the person publishes a change
- **THEN** the change reaches `main` through a merged pull request whose checks passed, never by a direct push

#### Scenario: Someone inspects the history

- **WHEN** the person or a collaborator opens the repository on GitHub
- **THEN** they find every published change as a merged pull request, a release and a changelog entry

### Requirement: Production and branch previews on Cloudflare Workers

Each project SHALL be deployed as a Cloudflare Worker in the person's own Cloudflare account, built by the Workers Builds Git integration. A push to `main` SHALL deploy production; a push to any other branch SHALL produce a preview deployment with its own URL.

#### Scenario: Production deploy

- **WHEN** a pull request is merged into `main`
- **THEN** Workers Builds builds the project and deploys it to the production URL

#### Scenario: Branch preview

- **WHEN** a branch other than `main` is pushed
- **THEN** Workers Builds publishes a preview of that branch at a stable URL without affecting production

### Requirement: Accounts belong to the person

merun-code SHALL operate only on accounts owned by the person (GitHub, Cloudflare and, later, the domain registrar). It SHALL NOT route projects through shared or merun-code-owned infrastructure.

#### Scenario: Setting up a project

- **WHEN** a project is created or adopted
- **THEN** the repository, the Workers and the tunnel relay are created in the person's own accounts

### Requirement: Stack profiles

Each project SHALL declare the stack profile it uses in its merun-code configuration. A profile SHALL bundle a template and a contract the skills rely on: how to install, run the dev server, build, check and deploy. Person-facing and internal skills SHALL be profile-agnostic and delegate stack-specific steps to the project's profile.

#### Scenario: Skill runs on any profile

- **WHEN** the `preview` skill runs on a project
- **THEN** it starts the dev server using the command declared by the project's profile, without stack-specific logic in the skill

#### Scenario: Adding a profile

- **WHEN** a new profile is added to merun-code
- **THEN** it ships its template and implements the profile contract, and no existing skill needs to change

### Requirement: Static profiles first

The first supported profiles SHALL produce static websites: a set of static files served by the Worker's static assets, with no server-side runtime. More than one static profile MAY coexist (for example different generators). The first profile's framework, components, styling and tooling are decided by the pilot (see `docs/roadmap.md`).

#### Scenario: Building a static project

- **WHEN** a project on a static profile is built
- **THEN** the output is static files deployed as Worker static assets

#### Scenario: Choosing among static profiles

- **WHEN** more than one static profile exists and the person creates a project
- **THEN** setup picks the default profile unless the project's needs or an adopted repository call for another, and explains the choice in plain language

### Requirement: Room for non-static profiles

The profile contract SHALL NOT assume a static output, so that future profiles (for example sites with server functions or data) can be added without redesigning the plugin.

#### Scenario: Future server-side profile

- **WHEN** a profile with server-side code is introduced later
- **THEN** it reuses the same change flow, preview, publishing and release skills through the profile contract

### Requirement: Monorepo-safe project root

A merun-code project SHALL be able to live in a subfolder of a larger repository. The plugin, specs, build, previews and deploy SHALL resolve paths relative to the project root, not the repository root.

#### Scenario: Project in a subfolder

- **WHEN** a project lives at `sites/yearbook/` inside a monorepo
- **THEN** its specs live under `sites/yearbook/openspec/`, Workers Builds builds from `sites/yearbook/`, and changes outside that folder are never touched by merun-code skills

#### Scenario: Several projects in one repository

- **WHEN** a repository contains two merun-code projects in different subfolders
- **THEN** each one has its own Worker, previews, specs, changelog and releases, and publishing one does not publish the other

### Requirement: GitHub operations through REST

Skills SHALL perform GitHub operations (pull requests, checks, releases, merges) through the GitHub REST API, so they work behind the cloud session proxy, which blocks GraphQL commands such as `gh pr` and `gh issue`, tag pushes and branch deletion. Tags SHALL be created server-side by the release API rather than pushed.

#### Scenario: Opening a pull request in a cloud session

- **WHEN** the publish skill opens a pull request from a cloud session
- **THEN** it uses a REST call (for example `gh api repos/{owner}/{repo}/pulls`) instead of `gh pr create`

#### Scenario: Creating a release

- **WHEN** a release is created
- **THEN** the tag is created by the GitHub releases REST API, not by `git push --tags`

