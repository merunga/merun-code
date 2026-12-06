## MODIFIED Requirements

### Requirement: Outbound-only agent

The tunnel agent SHALL connect from the session to the relay over outbound HTTPS only, so it works in cloud sessions behind a proxy and on local machines without opening ports. It SHALL use plain HTTPS requests (long polling for incoming requests, a separate request per response) and SHALL NOT depend on WebSocket or other connection upgrades, so it keeps working behind a proxy that intercepts TLS, injects network secrets or drops `Upgrade` headers. The agent token SHALL be sent on every request, so it can be supplied by a network secret.

#### Scenario: Cloud session behind a proxy

- **WHEN** the agent starts in a cloud session that only allows outbound traffic through an HTTPS proxy
- **THEN** it connects to the relay through the proxy and serves the local preview server

#### Scenario: Token stored as a network secret

- **WHEN** the agent token is a network secret for the relay host and the agent starts with a placeholder value
- **THEN** the proxy adds the real token to each request and the agent serves previews without the token ever being readable in the session
