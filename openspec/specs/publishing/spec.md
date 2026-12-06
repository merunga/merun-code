# publishing Specification

## Purpose

Make publishing a single explicit decision of the person, and make every publication traceable and reversible through versioned releases.
## Requirements
### Requirement: Publishing is explicit

Claude SHALL publish only when the person explicitly asks, and SHALL confirm before doing so, summarizing in plain language what will go live.

#### Scenario: Person asks to publish

- **WHEN** the person says to publish
- **THEN** Claude summarizes the changes, asks for confirmation, and publishes only after the person confirms

#### Scenario: No implicit publishing

- **WHEN** a change is settled but the person has not asked to publish
- **THEN** nothing reaches production

### Requirement: Publish pipeline

Publishing SHALL push the session branch, open a pull request, wait for all checks, archive the OpenSpec change on the branch, merge, and verify production. The person SHALL see only progress in plain language and the final production link.

#### Scenario: Successful publish

- **WHEN** the person confirms publishing and all checks pass
- **THEN** the change is archived into the project specs, the pull request is merged, production is verified, and Claude shares the production link

#### Scenario: Failing check

- **WHEN** a check fails during publishing
- **THEN** Claude tries to fix it; if it cannot, it leaves production untouched and explains in plain language what is blocking

### Requirement: Every publication is a release

Each publication SHALL create a GitHub release with a semantic version and a changelog entry. The version SHALL be derived from the spec deltas: a minor bump when requirements are added, a patch bump otherwise; major bumps only when the person agrees to a breaking redesign.

#### Scenario: New capability

- **WHEN** a published change adds a requirement (for example a new gallery)
- **THEN** the release bumps the minor version

#### Scenario: Content or fix

- **WHEN** a published change only modifies content or fixes behavior
- **THEN** the release bumps the patch version

### Requirement: Changelog

Each project SHALL keep a `CHANGELOG.md`, written in the person's language and generated from archived changes, and Claude SHALL show it whenever the person asks what has changed.

#### Scenario: Asking what changed

- **WHEN** the person asks what has changed recently
- **THEN** Claude answers from the changelog, with links to the releases

### Requirement: Rollback to any release

The person SHALL always be able to return production to an earlier release. A rollback SHALL be a Git commit that restores the project to that release's state, published through the normal pipeline as a new release, so that `main` and production stay aligned and the next publication does not undo it. Restoring a Worker version directly SHALL NOT be the rollback mechanism, because the next push to `main` overrides it.

#### Scenario: Production is broken

- **WHEN** the person asks to go back to the previous version
- **THEN** Claude confirms, creates a commit restoring that release's files, publishes it through the publish pipeline with priority, and records it as a new release

