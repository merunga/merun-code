## MODIFIED Requirements

### Requirement: Rollback to any release

The person SHALL always be able to return production to an earlier release. A rollback SHALL be a Git commit that restores the project to that release's state, published through the normal pipeline as a new release, so that `main` and production stay aligned and the next publication does not undo it. Restoring a Worker version directly SHALL NOT be the rollback mechanism, because the next push to `main` overrides it.

#### Scenario: Production is broken

- **WHEN** the person asks to go back to the previous version
- **THEN** Claude confirms, creates a commit restoring that release's files, publishes it through the publish pipeline with priority, and records it as a new release
