# skills-catalog Specification

## Purpose

Define the skills the merun-code plugin provides, their shared namespace, and the split between skills the person talks to and skills Claude uses internally. Includes the transparency tools that let the person look inside the black box.

## Requirements

### Requirement: Shared namespace

All merun-code skills SHALL be distributed in one Claude Code plugin named `merun` and invoked as `/merun:<skill>`. Skill names and instructions SHALL be written in English.

#### Scenario: Invoking a skill directly

- **WHEN** a person or agent types `/merun:preview`
- **THEN** the merun-code preview skill runs

### Requirement: Natural language first

Person-facing skills SHALL trigger from plain requests ("show me how it looks", "publish it", "go back") in any language. Knowing skill names SHALL never be required.

#### Scenario: Plain request

- **WHEN** the person writes "mostrame cómo queda"
- **THEN** the preview skill runs without the person naming it

### Requirement: Person-facing skills

The plugin SHALL provide at least these person-facing skills: `start` (create or adopt a project), `preview`, `publish`, `undo` (during prototyping), `rollback` (published releases), `changelog`, `ask` (answer questions about what the project contains, from its specs, changelog and code) and `help`.

#### Scenario: Asking the project

- **WHEN** the person asks "what pages does my site have?"
- **THEN** the `ask` skill answers from the project's specs and code in plain language

### Requirement: Internal skills

The plugin SHALL provide internal skills used by Claude: `doctor` (environment health), `spec` (infer an OpenSpec change from a diff), `check` (tests, spec validation, review), `release` (version, changelog, GitHub release) and `tunnel` (relay and agent management).

#### Scenario: Publishing composes internal skills

- **WHEN** the `publish` skill runs
- **THEN** it relies on `check` and `release` rather than duplicating their steps

### Requirement: Help and glossary

The `help` skill SHALL explain what the person can ask for and SHALL define terms the person may run into (preview, publish, release, conflict, rollback, branch, deploy) in plain language. Other skills SHALL offer a short explanation the first time such a term appears.

#### Scenario: Unknown term

- **WHEN** Claude has to mention a conflict to the person for the first time
- **THEN** it explains in one sentence what a conflict is and offers `help` for more

### Requirement: Glass box on request

The person SHALL be able to look inside at increasing depth: a plain summary of the last change, the history of changes with links to pull requests and previews, and the full proposal, diff and checks of any change.

#### Scenario: What did you do

- **WHEN** the person asks what Claude did
- **THEN** Claude summarizes what was asked, what changed and what was verified, and offers links to the details in GitHub
