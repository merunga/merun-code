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

Skills SHALL perform GitHub operations (pull requests, checks, merges) through the GitHub REST API, so they work behind the cloud session proxy, which blocks GraphQL commands such as `gh pr` and `gh issue`, tag pushes, branch deletion, and creating, editing or deleting releases. Tags and releases SHALL be created by a release workflow in the project, which runs on the default branch with the repository's own `GITHUB_TOKEN` and creates a tag and a release for every changelog version that has none. Sessions SHALL NOT need a token or permission to create releases.

#### Scenario: Opening a pull request in a cloud session

- **WHEN** the publish skill opens a pull request from a cloud session
- **THEN** it uses a REST call (for example `gh api repos/{owner}/{repo}/pulls`) instead of `gh pr create`

#### Scenario: Creating a release

- **WHEN** a publication's merge reaches the default branch with a new changelog version
- **THEN** the project's release workflow creates the tag and the GitHub release with that version's notes, and the publish skill waits for it

#### Scenario: Version published before the workflow existed

- **WHEN** the changelog lists a version that has no tag
- **THEN** the release workflow creates its tag on the commit that added that version to the changelog

### Requirement: Profile standards for agents

Each profile SHALL ship a standards document for agents describing how projects on that profile are built: folder structure, components, styling, content schema, images, routing and base path, checks, the contract commands, and what to avoid. When a project's profile is set, merun-code SHALL write that document to `.merun/profile.md` under the project root, stamped with the profile name and version. The file SHALL be managed by merun-code: never edited by hand, and replaced when the project moves to a new profile version. Like the rest of the plugin, it SHALL be written in English and is not shown to the person.

#### Scenario: Profile upgrade

- **WHEN** a project moves to a newer version of its profile
- **THEN** `.merun/profile.md` is replaced with the new version's standards, and the project's own rules are left untouched

#### Scenario: A project-specific convention comes up

- **WHEN** the person asks for a rule that applies only to their project (for example "never show surnames")
- **THEN** Claude records it in the project's own instructions file, not in `.merun/profile.md`

### Requirement: Project rules separate from profile standards

Project-specific agent rules SHALL live in the project's own agent instructions file (`CLAUDE.md`, or `AGENTS.md` when `CLAUDE.md` points to it) at the project root. That file belongs to the person: merun-code SHALL NOT overwrite it, and it SHALL be written in the person's language. It SHALL import `@.merun/profile.md`, so Claude Code loads the profile standards at the start of every session without a skill having to read them.

#### Scenario: New session

- **WHEN** a session starts on a merun-code project
- **THEN** Claude already has the project's rules and its profile standards in context before the first request

#### Scenario: Project in a monorepo subfolder

- **WHEN** the project lives at `apps/site/` inside a larger repository
- **THEN** its instructions file and `.merun/profile.md` live under `apps/site/`, and Claude loads them when working in that folder

### Requirement: Profile environment needs

Each profile SHALL declare what a cloud session needs to work on its projects: allowed hosts (for example `api.cloudflare.com` and the person's `*.<subdomain>.workers.dev` previews), environment variable names, secrets (name, hosts and header, never values) and setup steps. Skills SHALL rely on that declaration instead of hard-coding stack-specific hosts.

#### Scenario: Adding a profile with other needs

- **WHEN** a new profile needs a host the others do not (for example a package registry or an API)
- **THEN** it declares that host in its environment needs and no skill changes

