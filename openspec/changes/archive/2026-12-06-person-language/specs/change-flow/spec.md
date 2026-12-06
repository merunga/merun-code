## REMOVED Requirements

### Requirement: Project specs in the person's language

**Reason**: Replaced by "Project artifacts in the person's language", which also covers conversation, commits, pull requests and releases.

**Migration**: Apply the new requirement; existing projects keep their specs as they are.

## ADDED Requirements

### Requirement: Project artifacts in the person's language

Claude SHALL talk to the person in the language they use. Everything merun-code writes into the person's project SHALL be in that language: specs, proposals, changelog entries, commit messages, pull request titles and bodies, and release names and notes. Code identifiers and code comments SHALL follow the project's existing convention. merun-code's own plugin, skills and repository SHALL remain in English.

#### Scenario: Spanish-speaking person

- **WHEN** the person works in Spanish
- **THEN** Claude answers in Spanish, and the project's specs, proposals, changelog entries, commits, pull requests and releases are written in Spanish

#### Scenario: Skills written in English

- **WHEN** a merun-code skill, written in English, runs for a Spanish-speaking person
- **THEN** everything the person reads or finds in their accounts is in Spanish, and nothing from the skill's English wording leaks into the project
