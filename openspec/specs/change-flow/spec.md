# change-flow Specification

## Purpose

Let a person change their site the way they would with a designer: ask, look, adjust, and only then commit to it. Specs are inferred from what was built instead of written up front, and the whole process stays invisible unless the person wants to see it.
## Requirements
### Requirement: Prototype first

A change request SHALL be applied directly and shown in a preview as fast as possible. Specs, reviews and pull requests SHALL NOT be produced before the person is satisfied.

#### Scenario: Asking for a change

- **WHEN** the person asks for a change
- **THEN** Claude applies it in the session's working branch, runs the fast checks, and shares a preview link

### Requirement: Claude stops only when it must

During the change flow Claude SHALL stop to ask the person only when the request is ambiguous or before publishing. Everything in between SHALL run without asking.

#### Scenario: Ambiguous request

- **WHEN** a request can reasonably be understood in more than one way
- **THEN** Claude restates what it understood in one sentence and waits for confirmation before building

#### Scenario: Clear request

- **WHEN** a request is clear
- **THEN** Claude builds it and shows the preview without asking intermediate questions

### Requirement: Undo while prototyping

Every iteration SHALL be saved as a checkpoint on the session's branch so the person can go back to any earlier iteration before publishing.

#### Scenario: Going back

- **WHEN** the person says they preferred an earlier version during prototyping
- **THEN** Claude restores that iteration and shows its preview, keeping the later ones recoverable

### Requirement: Published changes are changed by deltas

Once published, a change SHALL NOT be undone by rewriting history. A later change of mind SHALL be recorded as a new change ("it was X, now it is Y"), and Claude SHALL explain this to the person in plain language when they ask to go back on something already published.

#### Scenario: Reverting a published decision

- **WHEN** the person asks to go back to how something was before an earlier publication
- **THEN** Claude explains that it will make a new change restoring the previous behavior, applies it as a new prototype, and records it as a delta when settled

### Requirement: Spec inferred on settle

When the person says the result is what they want, Claude SHALL infer an OpenSpec change from the diff and the conversation: a short proposal, spec deltas and tasks marked complete. It SHALL then validate the specs and run the full checks.

#### Scenario: Settling a change

- **WHEN** the person approves the prototype
- **THEN** Claude writes the change under the project's `openspec/changes/`, runs `openspec validate` and the project checks, fixes what fails, and tells the person it is ready to publish

### Requirement: One change set per session

Changes SHALL be scoped per session: each session works on its own branch, and everything settled in that session is published together.

#### Scenario: Two requests in one session

- **WHEN** the person asks for two changes in the same session before publishing
- **THEN** both are published together as one release

### Requirement: Parallel sessions and conflicts

When two sessions change the same project, publishing the second SHALL integrate the first. If their changes conflict, Claude SHALL tell the person, integrate what it can, ask only about genuine contradictions, and show a preview with instructions on what to check.

#### Scenario: Conflicting edits

- **WHEN** the person publishes from a session whose changes overlap with a change already published from another session
- **THEN** Claude explains in plain language that both sessions touched the same thing, integrates them, asks about any contradiction, and shares a preview pointing to the places to review before publishing

### Requirement: Project artifacts in the person's language

Claude SHALL talk to the person in the language they use. Everything merun-code writes into the person's project SHALL be in that language: specs, proposals, changelog entries, commit messages, pull request titles and bodies, and release names and notes. Code identifiers and code comments SHALL follow the project's existing convention. merun-code's own plugin, skills and repository SHALL remain in English.

#### Scenario: Spanish-speaking person

- **WHEN** the person works in Spanish
- **THEN** Claude answers in Spanish, and the project's specs, proposals, changelog entries, commits, pull requests and releases are written in Spanish

#### Scenario: Skills written in English

- **WHEN** a merun-code skill, written in English, runs for a Spanish-speaking person
- **THEN** everything the person reads or finds in their accounts is in Spanish, and nothing from the skill's English wording leaks into the project

