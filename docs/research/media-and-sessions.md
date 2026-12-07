# Research: heavy media and working across sessions

Open questions raised while maintaining the yearbook. Each should end with a finding, its source, and the resulting design choice, like `onboarding.md`.

## Heavy source material

The yearbook's source material lived in Google Drive: about 1.5 GB of high-resolution photos and videos, most of which never reached the site. It was processed on a local machine, in a folder ignored by git, and only the converted results were committed. Moving gigabytes through the conversation or a Drive connector does not make sense: every file would pass through the model's context.

1. **Direct transfer to the session's machine.** Can a cloud session copy files from Drive straight to disk (for example `rclone copy drive:<folder> <dir>`), so the session only sees names, sizes and results?
   - Selective download: list first (`rclone lsf`), then fetch by pattern, size or subfolder.
   - Credentials: an OAuth token created once on the person's computer, stored in the environment. How narrow can its scope be (a shared folder, a dedicated account)?
   - Hosts to allow, pinned binary, and the session's disk allowance (ephemeral, limited).
2. **Working on the person's own folder.** A cloud session can attach a folder on the person's computer (Remote Control) and run commands there, where the material already is, possibly synced by Google Drive for desktop. Only the converted results go to the repository. What are the limits (computer must be on, platform support, speed)?
3. **Media pipeline in the profile.**
   - A source folder ignored by git, converted with `sharp` (HEIC to WebP, sizes).
   - Metadata stripped (EXIF and GPS, important for children's privacy) and stable file names.
   - Videos: when to compress, when to embed from Vimeo or YouTube.
4. **Choosing photos without opening files.** A preview page with thumbnails of the source material, where the person marks what goes in and in what order.
5. **Name of the source folder.** It should not default to `insumos`. Options:
   - English (`sources/`, `raw/`)
   - the person's language
   - a name the person chooses, recorded in `.merun/project.json`

## When the session needs a computer

6. **Detecting heavy work.** The plugin should notice when a task involves a lot of data (gigabytes of media, long video processing) and say so: "this needs your computer" or "this will take a while here". The goal is still to solve it from a cloud session whenever possible.
7. **Moving between computer and cloud.** Can a cloud session start or hand work to a session on the person's computer, and get the result back? For example: process the media locally, then continue editing and publishing from the phone. How would the two sessions talk to each other (session messages, a shared branch, files in the repository), and what does the person see?

## Spec workflow

8. **Subagents and model roles in the change flow.** Reference: [Laboratoria/laboratoria.next](https://github.com/Laboratoria/laboratoria.next), `docs/model-routing-and-delegation.md`.
   - **Two roles.** `strong` handles requirements, design, open decisions, OpenSpec artifacts and critical review. `executor` handles bounded implementation, mechanical changes and tests against a decision already made.
   - **The lead dispatches executors.** The lead session runs on the strong role and dispatches executor phases to a subagent (`model: sonnet`) with a fixed brief: objective, allowed files, forbidden actions, verification and stop conditions.
   - **Executors are fenced.** They cannot commit, push, call `gh` or use connectors. Hooks restrict their writes to the brief's files. The lead inspects the diff, runs the checks and commits.
   - **Review is a separate pass** (for example an adversarial review), never self-review.
   - **User-owned model choice.** The executor's model can be overridden per run, and the actual model used is recorded.
   - **Questions for merun-code:**
     - which steps map to which role: `spec` and `publish` triage on strong; building a requested change, applying fixes and mechanical checks on executor
     - whether a review pass before publishing is worth its cost for non-technical people
     - how to keep it invisible to the person
     - how the executor guard hooks behave in untrusted or cloud workspaces
