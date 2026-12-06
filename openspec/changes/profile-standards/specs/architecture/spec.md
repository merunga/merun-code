## ADDED Requirements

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
