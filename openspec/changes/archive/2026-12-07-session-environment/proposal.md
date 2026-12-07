# Session environment declared in the project

## Why

Cloud sessions only reach what their environment allows. During the pilot the yearbook's branch preview was blocked until hosts were added by hand, and `workers.dev` alone did not cover its subdomains. What a project needs from a session (hosts, variables, secrets, setup) lived only in people's heads.

## What changes

For the person:
- When a session is missing something the project needs, Claude says exactly what and either asks for approval in one tap or gives the exact steps in Settings. Nothing is guessed, and secret values never go through the chat.

Technically:
- architecture: each profile declares the session environment its projects need (for example the Cloudflare API host and the person's preview hosts).
- project-setup: each project keeps `.merun/environment.json` under its root, combining the profile's needs with its own: allowed hosts, environment variable names and non-secret values, secret names with their hosts and header, and a setup script. Setup writes it; the doctor compares it with the current session and proposes exact-host changes for approval, or gives Settings steps for wildcards and secrets.
