# Tunnel agent over plain HTTPS requests

## Why

In the pilot, the tunnel agent token was stored as a network secret for the relay host. The cloud session proxy injected it correctly (the relay accepted a placeholder header), but on those connections it drops the `Upgrade: websocket` header, so the relay answered 426 and the agent never connected. Today the token has to live in a plain environment variable, readable by anyone who uses the environment.

## What changes

For the person:
- The preview tunnel works with its token stored as a network secret, so the token is never readable from the session.

Technically:
- preview-tunnel: the agent talks to the relay with plain HTTPS requests (long polling for incoming requests, one request per response), never WebSocket, so it works behind a proxy that intercepts TLS, injects secrets or drops upgrades. Implemented in Phase 4 with the multi-session relay; until then the token stays in an environment variable.
