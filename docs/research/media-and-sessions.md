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

6b. **Small batches without a computer.** For a few photos already on the phone, can they reach a cloud session's disk without going through the conversation (for example an upload page served through the preview link)?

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

## Findings (2026-12-07)

Researched against the official docs of Claude Code, rclone, sharp and Cloudflare (rclone, sharp and Cloudflare read from their source repositories, because their sites were blocked in the research session), plus tests in a claude.ai cloud session. Abbreviations: [CE](https://code.claude.com/docs/en/cloud-environments), [WEB](https://code.claude.com/docs/en/claude-code-on-the-web), [RC](https://code.claude.com/docs/en/remote-control), [PRJ](https://code.claude.com/docs/en/claude-projects), [MSG](https://code.claude.com/docs/en/cross-session-messaging), [rclone drive](https://github.com/rclone/rclone/blob/master/docs/content/drive.md).

### 1. Direct transfer to the session's machine

**Finding:** technically possible. The blocker is the credentials, not the network.
- **Network.** The default allowlist already includes `*.googleapis.com` and `accounts.google.com` ([CE](https://code.claude.com/docs/en/cloud-environments)). `downloads.rclone.org` is blocked.
- **Binary.** A pinned rclone can be downloaded from GitHub releases (allowed by default), checked against the release's `SHA256SUMS`, and run from a user folder. It is not preinstalled.
- **Configuration.** rclone takes a remote from environment variables (`RCLONE_CONFIG_<NAME>_TYPE=drive`, `_SCOPE`, `_TOKEN`, `_CLIENT_ID`, `_CLIENT_SECRET`). The token is created on a machine with a browser with `rclone authorize "drive"`.
- **Scope.** `drive.readonly` is the narrowest scope that can read existing files: `drive.file` only sees files rclone created. `--drive-root-folder-id` and `--drive-shared-with-me` narrow where rclone looks, not what the token can read. A real limit needs a dedicated account that only has the folder shared with it.
- **Selective transfer.** `rclone lsf` lists names and sizes; `--include`/`--files-from`, `--max-size` and `--max-transfer` pick and cap ([filtering](https://github.com/rclone/rclone/blob/master/docs/content/filtering.md)).
- **Blocker: OAuth client.** rclone's shared client ID stops working during 2026, so each person needs their own Google Cloud OAuth client ([rclone drive](https://github.com/rclone/rclone/blob/master/docs/content/drive.md)):
  - a Google Cloud project with the Drive API enabled and a consent screen
  - publishing the app, because grants expire after 7 days in testing mode
  - clicking through an "unverified app" warning
- **Token storage.** Environment variables are readable by anyone using the environment. Network secrets cannot hold a Drive access token, which expires in about an hour (Unverified).
- **Disk.** Up to 30 GB, and temporary: a reopened session gets a fresh machine ([CE](https://code.claude.com/docs/en/cloud-environments)).

**Design implication:**
- Direct download works and keeps file contents out of the model's context: list, pick a subset, cap the total, convert, then commit only the outputs.
- Because each person would need their own Google OAuth client, it is an advanced option ("connect a Drive folder"), not the default:
  - a dedicated or shared account with `drive.readonly`
  - the token kept in a personal environment
  - rclone pinned from GitHub releases and checked against `SHA256SUMS`
- Downloaded folders are disposable. The default for heavy material is question 2.

### 2. Working on the person's own folder

**Finding:**
- A session on the person's computer runs there, with local files and tools. The computer must stay on and the `claude` process running ([RC](https://code.claude.com/docs/en/remote-control)).
- Requirements:
  - a Pro, Max, Ultra, Team or Enterprise plan (Team and Enterprise need an Owner to enable it)
  - a claude.ai sign-in
  - not available with Zero Data Retention or HIPAA
- In a Project, a thread can run on the person's computer once the desktop app allows it (Settings › Claude Code › "Let your phone and claude.ai start sessions here", Claude Code 2.1.302 or later); it runs only while the computer is awake ([PRJ](https://code.claude.com/docs/en/claude-projects)).
- Folder rules seen in session tools (Unverified, not in public docs): the person approves each request, and the folder cannot be the home directory, a hidden folder under it, or `~/Library`.
- **Google Drive for desktop:**
  - In "Stream" mode, each file is downloaded when opened, and the app must be running. "Mirror" keeps a full copy.
  - On macOS its files live under `~/Library/CloudStorage/` (Unverified), which cannot be served as a computer folder: the script would read that path from the project folder.

**Design implication:**
- This is the recommended path for gigabytes, because nothing heavy moves:
  1. check that a computer is available
  2. ask the person to keep it awake
  3. measure first
  4. read only the chosen files
  5. commit only the results
- Scripts are written in Node, so they also run on Windows. The source path may sit outside the project folder.

### 3. Media pipeline in the profile

**Finding:**
- **HEIC.** sharp's prebuilt binaries cannot read iPhone HEIC photos: HEVC needs a globally installed libvips with libheif ([sharp](https://github.com/lovell/sharp/blob/main/docs/src/content/docs/api-output.md)). Tested with sharp 0.35.6: "Support for this compression format has not been built in: HEVC". `heic-convert` (WebAssembly libheif, LGPL-3.0) decoded a sample, and sharp then wrote WebP. Using `heic-decode` straight into sharp's raw input is likely faster (untested).
- **Metadata.** By default sharp removes all metadata, including the EXIF orientation. Tested: plain `.webp()` produced a sideways photo; `.rotate()` or `autoOrient` gives the right orientation with no EXIF. Never use `withMetadata()` or `keepExif()`. Capture dates, if needed for ordering, must be read before conversion.
- **Limits.** Workers static assets allow 25 MiB per file and 20,000 files per version on the free plan ([limits](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/platform/limits.mdx)).
- **Video.** ffmpeg happened to be present in the research VM but is not documented as preinstalled.

**Design implication:**
- A `media` step in the profile contract: a pinned Node script with `sharp` plus `heic-decode`.
- It writes WebP at fixed widths (never upscaled), always auto-oriented, with stable names (destination slug plus a short source hash) and a manifest.
- A check fails if any output carries EXIF or GPS.
- Videos:
  - short clips: H.264 720p under 25 MiB
  - longer ones: embedded from Vimeo (domain-restricted embeds for children's footage, plan-dependent) or unlisted YouTube, which is public to anyone with the link

### 4. Choosing photos without opening files

**Finding (design sketch):**
1. The media step makes small thumbnails, ignored by git, plus a `thumbs.json`.
2. A development-only page shows them behind the protected preview link. The person taps to include, drags to reorder and adds captions.
3. Saving writes `selection.json`. The session reads only that file and converts the chosen photos.

The model never opens image bytes, and thumbnails of children never go into git or a public page.

**Design implication:** add a `choose` step to the profile's media flow. Its page and endpoint live in the template, and it reuses the tunnel's access key.

### 5. Name of the source folder

**Finding:**
- `raw/` is ambiguous with camera RAW files.
- A name in the person's language would make scripts depend on it.
- People rarely type the name, because skills can say "your original photos folder".
- The source may live outside the repository on the person's computer.

**Design implication:**
- New projects default to `sources/` at the project root, next to `content/` and outside `src/` and `public/`, always listed in `.gitignore`.
- The folder is recorded as `sources` in `.merun/project.json`, so existing projects keep theirs (the yearbook keeps `insumos/`) and people can choose another.
- Machine-specific absolute paths go in a git-ignored `.merun/local.json`.

### 6. Detecting heavy work

**Finding:**
- A cloud session has about 4 vCPU, 16 GB RAM and 30 GB disk.
- Commands can run in the background for up to about 30 minutes.
- Idle machines can be reclaimed, losing uncommitted files.
- The docs point bigger workloads to Remote Control ([CE](https://code.claude.com/docs/en/cloud-environments)).
- Totals are cheap to get before downloading anything.

**Design implication:** the media step measures first (file count, total size, video minutes) and classifies the job, with thresholds in the profile contract, tuned in practice:
- **fine here:** for example under about 2 GB and no long videos
- **takes a while here:** run in the background and commit in batches
- **needs your computer:** for example over about 10 GB or several minutes of video

In the cloud, batches are committed and pushed, so a reclaimed machine loses at most one batch.

### 7. Moving between computer and cloud

**Finding:**
- **Projects:** a conversation can start a thread on the person's computer, and threads report back when they finish ([PRJ](https://code.claude.com/docs/en/claude-projects)).
- **Cross-session messaging:** plain text only. A cloud session cannot answer a message from another machine, and a message never counts as the person's approval ([MSG](https://code.claude.com/docs/en/cross-session-messaging)).
- **Moving a session:** `claude --cloud` sends a local task to the cloud, and `claude --teleport` brings a cloud session to the terminal ([WEB](https://code.claude.com/docs/en/claude-code-on-the-web)).
- **Session tools:** attaching a computer folder to the current cloud session was observed in session tools (Unverified for general availability).

**Design implication:**
- The repository is the handoff channel: the computer-side work commits the converted media and the manifest to the working branch, and the cloud session pulls and continues. Messages are only a "done" notice.
- Prefer attaching the computer folder to the current session, or using a Project thread, over coordinating two independent sessions.
- What the person sees:
  1. a card to allow the folder
  2. a request to keep the computer on
  3. progress
  4. "your photos are ready"
