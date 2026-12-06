## ADDED Requirements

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
