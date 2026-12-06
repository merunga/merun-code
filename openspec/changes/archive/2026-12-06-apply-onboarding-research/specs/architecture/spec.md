## ADDED Requirements

### Requirement: GitHub operations through REST

Skills SHALL perform GitHub operations (pull requests, checks, releases, merges) through the GitHub REST API, so they work behind the cloud session proxy, which blocks GraphQL commands such as `gh pr` and `gh issue`, tag pushes and branch deletion. Tags SHALL be created server-side by the release API rather than pushed.

#### Scenario: Opening a pull request in a cloud session

- **WHEN** the publish skill opens a pull request from a cloud session
- **THEN** it uses a REST call (for example `gh api repos/{owner}/{repo}/pulls`) instead of `gh pr create`

#### Scenario: Creating a release

- **WHEN** a release is created
- **THEN** the tag is created by the GitHub releases REST API, not by `git push --tags`
