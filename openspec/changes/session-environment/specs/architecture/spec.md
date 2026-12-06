## ADDED Requirements

### Requirement: Profile environment needs

Each profile SHALL declare what a cloud session needs to work on its projects: allowed hosts (for example `api.cloudflare.com` and the person's `*.<subdomain>.workers.dev` previews), environment variable names, secrets (name, hosts and header, never values) and setup steps. Skills SHALL rely on that declaration instead of hard-coding stack-specific hosts.

#### Scenario: Adding a profile with other needs

- **WHEN** a new profile needs a host the others do not (for example a package registry or an API)
- **THEN** it declares that host in its environment needs and no skill changes
