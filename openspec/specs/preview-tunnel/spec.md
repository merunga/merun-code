# preview-tunnel Specification

## Purpose

Show the uncommitted working copy of any session — cloud or local — on a public HTTPS URL protected by access control, so the person can preview changes from any device, including their phone.

## Requirements

### Requirement: One relay per person

Each person SHALL have a single tunnel relay Worker in their own Cloudflare account, serving all their projects and sessions.

#### Scenario: Second project

- **WHEN** the person sets up a second project
- **THEN** setup reuses the existing relay instead of deploying a new one

### Requirement: Outbound-only agent

The tunnel agent SHALL connect from the session to the relay over outbound HTTPS only, so it works in cloud sessions behind a proxy and on local machines without opening ports.

#### Scenario: Cloud session behind a proxy

- **WHEN** the agent starts in a cloud session that only allows outbound traffic through an HTTPS proxy
- **THEN** it connects to the relay through the proxy and serves the local preview server

### Requirement: Parallel sessions

The relay SHALL serve several sessions at the same time, each on its own URL, so that a new session never interrupts another session's preview.

#### Scenario: Two sessions at once

- **WHEN** two sessions start previews for the same or different projects
- **THEN** each one gets a distinct preview URL and both stay available

### Requirement: Access control

Preview URLs SHALL require authentication before showing any content. Agent credentials and visitor credentials SHALL be independent.

#### Scenario: Unauthenticated visitor

- **WHEN** someone opens a preview URL without access
- **THEN** they see an access page and no project content

### Requirement: Idle shutdown and resume

The agent SHALL stop after a period without visits, and Claude SHALL restart the local server and the agent transparently the next time the person asks for a preview.

#### Scenario: Resuming after idle

- **WHEN** the person asks for a preview after the agent stopped for inactivity
- **THEN** Claude restarts it and shares the same or a new preview link without asking the person to do anything
