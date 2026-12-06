# Profile standards that every session loads

## Why

Once a project's profile is set, Claude needs to know how projects on that stack are built (structure, components, styling, content schema, checks, commands) every time it works on them. The pilot showed the yearbook's agent instructions mixing stack conventions with project-specific rules, so improving the stack meant editing each project's own rules by hand.

## What changes

For the person:
- Nothing to do. Claude knows the conventions of their kind of site from the first message of every session, and their own rules (for example privacy or tone) are never overwritten when merun-code improves.

Technically:
- architecture: each profile ships a standards document; merun-code writes it to `.merun/profile.md` under the project root as a managed file, stamped with the profile name and version, and replaces it on profile upgrades.
- architecture: project-specific agent rules live in the project's own instructions file, owned by the person; that file imports `@.merun/profile.md` so Claude Code loads the standards at the start of every session, also in a monorepo subfolder.
- project-setup: setup writes the standards file and the import when creating or adopting a project; the doctor restores or updates them when they are missing or outdated.
