## ADDED Requirements

### Requirement: Session environment declared in the project

Each project SHALL keep its session environment needs in `.merun/environment.json` under the project root: allowed hosts, environment variable names with non-secret values, secrets with their hosts and header, and the setup script to run when a session starts fresh. The declaration SHALL combine the profile's needs with the project's own and SHALL never contain secret values. Setup SHALL write it when creating or adopting a project and update it when the project's needs change.

#### Scenario: Project with a preview tunnel

- **WHEN** a project uses the person's preview tunnel
- **THEN** its declaration lists the relay host and the agent token secret (name, host and header), without the token itself

#### Scenario: Several projects in one repository

- **WHEN** a repository contains two merun-code projects
- **THEN** each one has its own declaration, and a session working on both needs what either one declares

### Requirement: Session checked against the declaration

The doctor SHALL compare the current session with the project's `.merun/environment.json`. For missing exact hosts, variables or a missing setup script it SHALL propose the change through the environment's approval flow. For what the session cannot change itself (wildcard hosts and secrets) it SHALL give the person the exact steps in the environment settings, naming each host, secret and header. It SHALL never ask for a secret value in the conversation.

#### Scenario: Branch previews blocked

- **WHEN** the declaration lists `*.merunga.workers.dev` and the session's allowlist does not cover it
- **THEN** the doctor explains in one sentence why previews need it and gives the steps to add that wildcard in the environment settings

#### Scenario: Missing exact host

- **WHEN** the declaration lists `api.cloudflare.com` and the session blocks it
- **THEN** the doctor proposes adding that host and the person approves it in one tap
