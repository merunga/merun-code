## MODIFIED Requirements

### Requirement: Greenfield start from a conversation

A person with Claude Code and the merun-code plugin SHALL be able to create a project by asking for it. Because cloud sessions cannot create repositories, greenfield setup SHALL use the Deploy to Cloudflare flow, which copies a profile template into the person's GitHub account, creates the Worker and connects Workers Builds. Claude SHALL prepare the link for the default profile, guide the person through each consent screen, and continue in a session attached to the new repository. On a local machine with `gh` authenticated, setup MAY create the repository directly instead.

#### Scenario: First project

- **WHEN** the person says they want to create a website and has no project yet
- **THEN** Claude gives them a Deploy to Cloudflare link for the default profile's template, explains each screen they will see, and once the repository exists continues with a working production URL and a first preview

#### Scenario: First project on a local machine

- **WHEN** the person starts a project on a local machine where `gh` is authenticated
- **THEN** setup may create the repository from the profile template directly and connect Workers Builds

### Requirement: Guided account and connection setup

When an account, credential or connection is missing, setup SHALL guide the person step by step in plain language, doing automatically everything that can be automated and giving exact instructions (where to click, what to copy) for the rest. Credentials SHALL never be printed in the conversation, committed to the repository, or stored as plain environment variables. In cloud sessions, tokens SHALL be stored as network secrets of the environment; on local machines, in the tool's own credential store.

#### Scenario: Missing Cloudflare account

- **WHEN** setup finds no usable Cloudflare credentials
- **THEN** Claude explains why an account is needed, walks the person through creating or connecting it, and resumes setup where it stopped

#### Scenario: Secret handling

- **WHEN** a token is needed in a cloud session (for example the Cloudflare API token or the tunnel agent token)
- **THEN** Claude gives a pre-filled link to create it with minimal permissions and asks the person to paste it as a network secret in the environment settings, never in the chat

## ADDED Requirements

### Requirement: Plugin availability check

Projects SHALL ship a session start hook that checks whether the merun-code plugin is available. Cloud sessions do not install plugins declared in a repository, so when the plugin is missing the session SHALL tell the person in plain language and explain how to add the merun-code marketplace once in their Claude account.

#### Scenario: Plugin missing in a cloud session

- **WHEN** a session starts on a merun-code project and the plugin is not installed
- **THEN** Claude tells the person the merun-code tools are missing and gives the one-time steps to add them
