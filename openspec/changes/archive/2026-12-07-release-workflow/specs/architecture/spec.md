## MODIFIED Requirements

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
