# Research: onboarding without friction

Goal: a non-technical person goes from "I want a website" to a published site, on their own accounts, ideally from a phone in a Claude Code cloud session. Each question below should end with a finding, its source, and the resulting design choice.

Findings researched on 2026-12-06 against the official docs of GitHub, Cloudflare, Claude Code (code.claude.com/docs), npm and Node.js. "Unverified" marks claims that no official page confirmed; the reason is given each time. Docs abbreviated below: [CE](https://code.claude.com/docs/en/cloud-environments) (Claude Code cloud environments), [WEB](https://code.claude.com/docs/en/claude-code-on-the-web), [QS](https://code.claude.com/docs/en/web-quickstart), [Builds API](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/).

## Accounts

1. What is the shortest path to create a GitHub account and a Cloudflare account? Which steps can Claude guide with exact links, and which require the person (email verification, CAPTCHA, 2FA)?

   **Finding:** GitHub signup is at github.com/signup, with email or "Continue with Google". The person must verify their email, and cannot create a repository until they do ([GitHub: creating an account](https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github)). The emailed numeric code and the visual puzzle are Unverified: the official docs do not describe them, only third-party tutorials do.

   2FA is not mandatory for every GitHub account. It becomes mandatory once GitHub "selects" an account for a contributor action, such as creating a release or publishing an action. The person then has 45 days to enroll, then a 7-day grace period ([mandatory 2FA](https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/about-mandatory-two-factor-authentication)). The first 2FA method must be a TOTP app or SMS. GitHub Mobile, passkeys and security keys can only be added afterwards ([configuring 2FA](https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication)).

   Cloudflare signup is at [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up): email and password, then a verification email ([create account](https://developers.cloudflare.com/fundamentals/account/create-account/)). That page mentions no CAPTCHA and no 2FA requirement. Setting up Zero Trust (needed only for Cloudflare Access) tells the person to enable 2FA first ([Zero Trust setup](https://developers.cloudflare.com/cloudflare-one/setup/)).

   Claude can give the exact links. The person must do these steps themselves: email verification, any bot challenge, passwords, and 2FA enrollment.

   **Design implication:** `start` sends the two signup links and waits, and recommends "Continue with Google" on GitHub to save a password. Because merun-code creates a GitHub release on every publish, it should warn that GitHub may require 2FA later. It should guide TOTP enrollment (or a passkey after TOTP) up front, so the 45-day deadline does not lock the person out.

2. Does Cloudflare require a payment method for anything merun-code needs (Workers free plan, Workers Builds, custom domains)?

   **Finding:** No official page says that a card is needed for the following on the Workers Free plan ([pricing](https://developers.cloudflare.com/workers/platform/pricing/)):
   - 100,000 requests a day; static asset requests are free and unlimited.
   - A workers.dev subdomain ([workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)).
   - Workers Builds: 3,000 build minutes a month, 1 concurrent build, 20-minute timeout ([builds limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/)).
   - SQLite-backed Durable Objects, used by the relay ([DO pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/)).

   That no card is needed is still Unverified: no page states it either way. Custom domains need an active zone in the account ([custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)). Registering a domain costs money; adding an existing domain on the Free plan has no documented card requirement (Unverified). Zero Trust, needed for Cloudflare Access, asks for payment details even on the Free plan ("you will not be charged") ([Zero Trust setup](https://developers.cloudflare.com/cloudflare-one/setup/)).

   **Design implication:** the core path needs no card: Workers, Builds, workers.dev and the DO-based relay. Avoid Cloudflare Access in the default onboarding because it asks for a card (see question 15). Buying a domain is an optional, later step (Phase 5). Re-check the card question during the pilot by creating a test account by hand.

## Authentication in cloud sessions

3. GitHub: compare the GitHub MCP connector, `gh auth login` with device flow, and fine-grained tokens stored as environment secrets. Which works in cloud sessions, on local machines, and with the least exposure?

   **Finding:** Cloud sessions already have GitHub auth built in, and it is a fourth option the question did not list. The person connects GitHub once, by installing the Claude GitHub App during web onboarding, or by running `/web-setup` from a local terminal, which uploads their `gh` token ([WEB](https://code.claude.com/docs/en/claude-code-on-the-web)).

   How the built-in auth behaves ([CE, GitHub proxy](https://code.claude.com/docs/en/cloud-environments)):
   - A GitHub proxy swaps a scoped credential for the real token, so the token never enters the VM.
   - Pushes to any branch are allowed. Branch deletion, tags and the GraphQL endpoint are blocked.
   - API calls only work on repositories attached to the session.
   - `gh` is preinstalled with `GH_TOKEN` set to a placeholder. `gh api` (REST) works. `gh pr` and `gh issue` fail with a 403 because they use GraphQL, even with a personal `GH_TOKEN`.
   - Built-in GitHub tools cover reading issues and PRs and creating PRs.

   The other three options:
   - **GitHub MCP server** (`https://api.githubcopilot.com/mcp/`). The Claude Code guide documents a PAT sent as a Bearer header ([install guide](https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-claude.md)), so it does not remove the need for a token. Whether it works with no Copilot plan is Unverified: GitHub says it is available to all users, but does not address the remote endpoint specifically ([GitHub docs](https://docs.github.com/en/copilot/how-tos/provide-context/use-mcp/use-the-github-mcp-server)).
   - **`gh auth login`**. Uses a device code at github.com/login/device that can be approved from any device (codes last 15 minutes), so it works headless. The token goes to the OS keychain, with a plain-text fallback ([gh auth login](https://cli.github.com/manual/gh_auth_login), [device flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)). It requests broad scopes (at least `repo`, `read:org`, `gist`).
   - **Fine-grained PATs**:
     - Permissions: Contents write (push, releases), Pull requests write, Workflows write (`.github/workflows`), and Administration write to create repositories ([permissions table](https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens)).
     - Fine-grained PATs cannot use the Checks API ([managing PATs](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)).
     - A documented template URL pre-fills the name, expiry and permissions: `github.com/settings/personal-access-tokens/new?name=…&expires_in=…&contents=write&pull_requests=write…`. The repository selection cannot be pre-filled ([changelog](https://github.blog/changelog/2025-08-26-template-urls-for-fine-grained-pats-and-updated-permissions-ui)).
     - In a cloud session, a PAT set as an environment variable is plaintext to anyone using the environment. GraphQL stays blocked, and network secrets are never attached to GitHub ([CE](https://code.claude.com/docs/en/cloud-environments)).

   **Design implication:**
   - **Cloud:** rely on the built-in GitHub proxy and App. There is no token in the VM, and it is the least exposure. Skills must use `gh api` REST calls and the built-in tools, never `gh pr`, `gh issue` or GraphQL. Releases are created with `POST /repos/{o}/{r}/releases`, which creates the tag server-side. Verify this during the pilot, because the proxy blocks tag pushes and it is Unverified whether a release-created tag counts.
   - **Local:** `gh auth login` (device/web flow), which the `doctor` installs and runs.
   - Do not use the GitHub MCP server or PAT environment variables.

4. Cloudflare: `wrangler login` uses a localhost OAuth callback that does not work in cloud sessions. Compare the official Cloudflare MCP servers and scoped API tokens stored as environment secrets. Which minimal token permissions does merun-code need?

   **Finding:** The premise has changed. `wrangler login --device` now uses the OAuth Device Authorization Grant ([wrangler login](https://developers.cloudflare.com/workers/wrangler/commands/general/)):
   - It starts no callback server. It prints a URL and a code and polls for about 5 minutes.
   - Cloudflare recommends it for SSH, containers and Codespaces.
   - Cloudflare still recommends API tokens for headless and CI use.
   - The OAuth token is stored in the VM's Wrangler config, so it is readable inside the session. Whether it survives a VM rebuild is Unverified.

   The official Cloudflare API MCP server ([servers list](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/)):
   - At `https://mcp.cloudflare.com/mcp`, it covers the whole API through "Code Mode" tools (`search`, `execute`).
   - It authenticates with OAuth, where the person picks permissions, or with a Bearer API token.
   - The separate Workers Builds and Bindings MCP servers no longer appear on the official list (Unverified whether they still exist).

   API tokens ([env vars](https://developers.cloudflare.com/workers/wrangler/system-environment-variables/)):
   - Wrangler reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
   - The "Edit Cloudflare Workers" template is broader than needed: it also includes KV, R2, Tail and Routes ([templates](https://developers.cloudflare.com/fundamentals/api/reference/template/)).
   - Pre-filled token links exist: `dash.cloudflare.com/profile/api-tokens?permissionGroupKeys=…&name=…`. Unknown permission keys are silently dropped ([token template URLs](https://developers.cloudflare.com/fundamentals/api/how-to/account-owned-token-template/)).
   - The Builds API rejects account-owned tokens, so a user token is required to read build status ([Builds API](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/)).

   Minimal permissions (no official page lists a minimum; inferred from the Builds API page and the templates):
   - Account › Workers Scripts: Edit. Covers deploy with static assets, Worker secrets and Durable Object classes.
   - Account › Account Settings: Read.
   - Account › Workers Builds Configuration: Read, or Edit if setup configures builds.
   - Zone › Workers Routes: Edit, only for Phase 5 domains.

   **Design implication:** production deploys go through Workers Builds, so day-to-day sessions only need read access to builds plus the tunnel relay deploy. Recommended approach:
   - **Cloud:** a user API token with the permissions above, created from a pre-filled link and stored as a network secret for `api.cloudflare.com` (see question 5). Use `wrangler login --device` as the fallback when the person cannot add a secret.
   - **Local:** `wrangler login` (browser), or `--device`.
   - **MCP server:** optional for Claude-driven inspection, not a dependency.

5. How are secrets provided to Claude Code cloud environments, and how can a skill ask the person to add one without the value ever passing through the conversation?

   **Finding:** Each cloud environment holds environment variables, a setup script and network secrets ([CE](https://code.claude.com/docs/en/cloud-environments)):
   - **Environment variables** use `.env` format and are plaintext: "Anyone who uses the environment can read the values". The dialog warns against putting secrets there.
   - **Network secrets** are stored per environment. The person adds them in the Edit cloud environment dialog: Network secrets › Add secret, with the allowed hosts and a header (default `Authorization: Bearer`).
     - Anthropic's agent proxy adds the secret after the request leaves the VM, so the value is never in the VM's environment or files, and it cannot be viewed again.
     - Secret hosts are reachable even if the allowlist would block them.
     - Secrets are never attached to GitHub, `api.anthropic.com`, public package registries or setup-script requests.
     - Team and Enterprise Admin and User roles get a one-host form with no wildcards.
     - Not available in self-hosted environments, or with customer-managed encryption keys.
   - The public docs describe no tool that lets Claude prompt for a secret. A `request_credential` tool is referenced in this research session's own tooling, but it was not available here and is undocumented (Unverified).

   Verified in the Phase 1 pilot (2026-12-06): a network secret replaces the `Authorization` header the client sends, and is added even when the client sends none. On those connections the proxy drops `Upgrade: websocket`, so WebSocket clients fail (see `docs/decisions.md`). Wrangler refuses to run without a `CLOUDFLARE_API_TOKEN`, so it would need a placeholder value. This has to be tested.

   **Design implication:** a skill never asks for a secret value in chat. It tells the person where to click (environment selector › Edit › Network secrets › Add secret), with the host and header to enter, then checks by calling the API (for example `GET /user/tokens/verify`). Two secrets are planned:
   - The Cloudflare token for `api.cloudflare.com`.
   - The tunnel agent token for the person's relay hostname.

   During the pilot, test Wrangler with a placeholder `CLOUDFLARE_API_TOKEN` plus the network secret. If that fails, call the Cloudflare REST API directly for what sessions need (build status, previews), and keep Wrangler for local use and the one-time relay deploy (`wrangler login --device`).

6. Which hosts must a cloud environment allow (GitHub, Cloudflare API, the person's relay, npm registry)? Can setup propose the allowlist change itself?

   **Finding:** Network access has three levels: None, Limited (the default allowlist plus custom domains) and Full ([CE, access levels](https://code.claude.com/docs/en/cloud-environments)). New environments start at Limited with package managers allowed.

   The default list includes `github.com`, `api.github.com`, `raw.githubusercontent.com`, `codeload.github.com` and `registry.npmjs.org`. It does not include `api.cloudflare.com` or `*.workers.dev`. GitHub traffic, enabled MCP connectors and network-secret hosts bypass the allowlist at every level.

   Custom domains go one per line under Allowed domains (`*.` wildcards allowed), and running sessions follow a change within about a minute. A blocked host returns 403 with `x-deny-reason: host_not_allowed` ([errors](https://code.claude.com/docs/en/errors#host-not-allowed-in-a-cloud-session)). The public docs describe only manual edits. This session's tooling includes environment-editing tools (`get_environment`, `update_environment`, `create_environment`) that show the person an approval prompt for every change, but they are not in the public docs (Unverified as a stable API). The proxy's CA bundle path is not documented (Unverified). The current yearbook tunnel uses `/root/.ccr/ca-bundle.crt` when it exists.

   **Design implication:** hosts to allow:
   - `api.cloudflare.com`: needed by Wrangler and the REST API.
   - The relay hostname (`<relay>.<subdomain>.workers.dev`).
   - The project's preview hostnames, if skills fetch them to check them.

   If both are set up as network secrets, no allowlist edit is needed for them. Otherwise, `start` shows the exact lines to paste into Allowed domains. Where the approval-prompt tool exists, setup calls it; otherwise it falls back to instructions. The tunnel agent keeps honoring `HTTPS_PROXY` and an optional CA bundle.

## Cloudflare Workers Builds

7. Can the GitHub connection of Workers Builds be created through the API, or does it require the dashboard? If manual, what is the minimum click path to document?

   **Finding:** Partly through the API. `POST /accounts/{id}/builds/workers` connects a repository to a Worker. It takes `script_tag`, `git_repository` (GitHub user and repo IDs, branch), `production_settings` and `previews_enabled`, and needs a `build_token_uuid` from `GET /builds/tokens` ([Builds API](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/), [repo connections upsert](https://developers.cloudflare.com/api/resources/workers_builds/subresources/repos/subresources/connections/methods/upsert)). The API needs a user token, not an account token.

   The Cloudflare GitHub App must be installed and authorized once through the dashboard ([GitHub integration](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)). The minimum click paths ([builds](https://developers.cloudflare.com/workers/ci-cd/builds/)):
   - New Worker: Workers & Pages › Create application › Import a repository (GitHub) › pick the repo › Save and Deploy.
   - Existing Worker: Worker › Settings › Builds › Connect › repo › Save.

   The Worker name in the dashboard must match `name` in the Wrangler config, or the build fails.

   The "Deploy to Cloudflare" button (`https://deploy.workers.cloudflare.com/?url=<public repo>[/tree/branch/subdir]`) does several things in one flow ([deploy buttons](https://developers.cloudflare.com/workers/platform/deploy-buttons/)):
   - Clones a public template into the person's GitHub.
   - Creates the Worker.
   - Connects Workers Builds.
   - Provisions bindings.

   **Design implication:** for greenfield projects, use a Deploy to Cloudflare button per stack profile. It covers account linking, repo creation, Worker creation and the Builds connection in one guided flow the person can finish on a phone. It also works around the fact that cloud sessions cannot create repositories (question 12). For adopting an existing repo, document the "Existing Worker" click path. When the GitHub App is already installed and a user token is available, call the API instead.

8. Configuring a root directory for a project inside a monorepo subfolder; building several Workers from one repository.

   **Finding:** Each Worker connected to Builds has its own root directory, where its Wrangler config sits and its commands run. Optional build watch paths limit builds to changes under given paths. Several Workers can be connected to the same repository, and each build reports its own GitHub check run ([advanced setups](https://developers.cloudflare.com/workers/ci-cd/builds/advanced-setups/)). Exclude patterns are not documented (Unverified). The Deploy button accepts a subdirectory, but deploys one Worker per button ([deploy buttons](https://developers.cloudflare.com/workers/platform/deploy-buttons/)).

   **Design implication:** for each project, set the Worker's root directory to the project folder and its watch path to that folder plus any shared packages. The profile contract keeps `wrangler.jsonc` at the project root, and skills always pass the project path. Worker names must be unique across the account, for example `<repo>-<folder>`.

9. How preview deployments are named and discovered (check runs, pull request comments, API) so skills can find a branch's preview URL reliably.

   **Finding:** Preview builds are turned on in Settings › Build › Branch control › Enable Preview Builds ([build branches](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/)). New Workers use the "Worker Previews" model (`npx wrangler preview`, Wrangler 4.135.0 or later), and switching an existing Worker to it is one-way.

   Previews ([custom domains](https://developers.cloudflare.com/workers/previews/custom-domains/), [previews](https://developers.cloudflare.com/workers/previews/)):
   - URLs are `<preview-name>-<worker>.<subdomain>.workers.dev`, and a fixed `<deployment-id>-<worker>…` per deployment. On a custom domain they are `<preview-name>.<domain>`, with an automatic wildcard DNS record and certificate.
   - They are public by default and carry `noindex` on workers.dev.
   - Free plan: 100 previews per Worker; the oldest are deleted when the limit is reached.
   - How a branch name maps to `<preview-name>` is Unverified: the docs do not specify sanitization.

   Every build posts a GitHub check run, and pull requests get a comment with the preview URL ([GitHub integration](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)). The API lists previews (`GET /builds/workers/{tag}/previews`), builds (90 days) and logs ([Builds API](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/)). The older Version preview URLs are not available for Workers that use Durable Objects ([version previews](https://developers.cloudflare.com/workers/configuration/previews/)). That limits only the relay, not the sites.

   **Design implication:** skills find a branch's preview by asking the Builds API for the latest build of the branch's head commit, then its preview URL. Never build the URL from the branch name. Fallback: read the check run for the commit with `gh api repos/{o}/{r}/commits/{sha}/check-runs` (REST, allowed by the cloud proxy). Whether the Claude GitHub App credential can read Checks is Unverified; fine-grained PATs cannot. Branch names should stay short ASCII slugs to keep URLs readable.

10. Rollback: Workers versions and deployments (`wrangler rollback`, API) and how to keep `main` aligned afterwards.

    **Finding:** A rollback creates a new deployment that points at an earlier version, through `wrangler rollback [version-id]` or the dashboard ([rollbacks](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)).
    - Only the 100 most recent versions are eligible. Versions older than 30 days are deleted unless they are among those 100 or currently deployed.
    - Rollback is blocked across Durable Object migrations and across some binding changes.
    - Static assets are stored with each version. KV, R2, D1 and DO data are not versioned ([versions and deployments](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/)).

    Cloudflare gives no guidance on keeping Git in sync (Unverified). As a consequence of how Builds works, the next push to `main` deploys `main` again, which silently undoes a Wrangler rollback.

    **Design implication:** the primary rollback is in Git. Create a commit on `main` that restores the tree of the target release tag, then publish it as a new release; Workers Builds deploys it. This matches the decision that a rollback is itself a release and keeps `main` the source of truth. Use `wrangler rollback` only as an emergency, instant step, immediately followed by the Git restore commit. The 100-version window is another reason not to depend on it for old releases.

## Plugin distribution

11. Installing the `merun` plugin from this repository's marketplace: in a cloud session, on a local machine, and declared in a project's `.claude/settings.json` so collaborators get it automatically.

    **Finding:**
    - **Locally:** `/plugin marketplace add merunga/merun-code`, then `/plugin install merun@<marketplace>`. One-step forms also exist: `/plugin install merun --marketplace merunga/merun-code` (v2.1.275+) and from the shell `claude plugin install merun --marketplace merunga/merun-code` (v2.1.292+) ([install plugins](https://code.claude.com/docs/en/plugins/install#add-a-marketplace)).
    - **Collaborators, locally:** `claude plugin marketplace add … --scope project` writes `extraKnownMarketplaces` to `.claude/settings.json`. It is honored once the folder is trusted ([host a marketplace](https://code.claude.com/docs/en/plugins/host-marketplace), [settings reference](https://code.claude.com/docs/en/settings-reference#extraknownmarketplaces)).
    - **Cloud sessions:** they do not add marketplaces declared in a repository's settings, and user-scope plugins do not carry over ([CE, what carries over](https://code.claude.com/docs/en/cloud-environments)). To use a plugin in the cloud, add the marketplace or plugin to the claude.ai account at claude.ai/customize/plugins (Add › Add marketplace › `owner/repo`), then start a new session. Plugins added there also sync to local Claude Code and the desktop app ([plugins overview](https://claude.com/docs/plugins/overview)).
    - **What loads from the repository:** `.claude/skills`, agents, commands, `CLAUDE.md`, hooks and permissions do load in single-repo cloud sessions. SessionStart hooks do not run in multi-repo sessions or in Project threads ([CE](https://code.claude.com/docs/en/cloud-environments)).

    **Design implication:** the canonical install is a one-time "add merunga/merun-code at claude.ai/customize/plugins". It covers phone, web, desktop and the CLI. Projects still declare `extraKnownMarketplaces` and `enabledPlugins` for local collaborators. Each project also keeps a small committed SessionStart hook (gated on `CLAUDE_CODE_REMOTE=true`) that detects a missing plugin and tells the person the one step to enable it. Do not copy skills into projects (decision of 2026-12-06).

12. Greenfield entry point: before a project exists, how does the person get the plugin into their first session?

    **Finding:**
    - A cloud session can start with "No repository" ([QS](https://code.claude.com/docs/en/web-quickstart)).
    - The docs do not describe creating a GitHub repository from a session; they tell people to create one on GitHub first. API calls only reach repositories attached to the session ([CE](https://code.claude.com/docs/en/cloud-environments)).
    - A prefilled launch link exists, `claude.ai/code?prompt=…&repositories=owner/repo&environment=…` ([QS](https://code.claude.com/docs/en/web-quickstart)).
    - Plugins added at claude.ai/customize/plugins are available in every new session, with or without a repository.
    - The Deploy to Cloudflare button creates the repository in the person's GitHub (question 7).

    **Design implication:** greenfield flow:
    1. The person adds the merun plugin at claude.ai/customize/plugins (one link, one click).
    2. They open a no-repository session and say "I want a website". The `start` skill walks them through creating the accounts.
    3. They press the profile's Deploy to Cloudflare button, which creates the repo and the Worker and connects Builds.
    4. They make sure the Claude GitHub App can see the new repo.
    5. `start` gives them a prefilled `claude.ai/code?repositories=<new repo>&prompt=…` link to continue in a session attached to the project.

    Verify the full flow on a phone during Phase 3.

13. npm publication: trusted publishing from GitHub Actions (OIDC, provenance) vs an npm token secret; what the `merun-code` package should contain so `npx merun-code` is a useful entry point next to the plugin marketplace.

    **Finding:**
    - **Trusted publishing** requires npm CLI 11.5.1+, Node 22.14.0+, `permissions: id-token: write`, GitHub-hosted runners, and a `repository.url` that matches the repo exactly. Provenance is added automatically, except for private source repositories ([trusted publishers](https://docs.npmjs.com/trusted-publishers)).
    - **The package must exist** before a trusted publisher can be configured, so the first publish is manual (`npm login` then `npm publish`) ([npm trust](https://docs.npmjs.com/cli/v11/commands/npm-trust)).
    - **Tokens:** classic tokens were revoked on 2025-12-09 ([changelog](https://github.blog/changelog/2025-12-09-npm-classic-tokens-revoked-session-based-auth-and-cli-token-management-now-available/)). Granular write tokens last at most 90 days and enforce 2FA by default ([changelog](https://github.blog/changelog/2025-11-05-npm-security-update-classic-token-creation-disabled-and-granular-token-changes/)). Around January 2027, bypass-2FA tokens lose direct publish and can only stage a publish for 2FA approval ([access tokens](https://docs.npmjs.com/about-access-tokens)).
    - **`npx`** runs the package's single `bin`, or the bin named after the package. It prompts before installing unless `-y` is given ([npx](https://docs.npmjs.com/cli/v11/commands/npx)).
    - **Claude Code** itself installs natively without Node ([setup](https://code.claude.com/docs/en/setup)).

    **Design implication:** use trusted publishing with no stored token. Publish 0.0.1 once by hand from the maintainer's machine with 2FA, then configure the trusted publisher for the release workflow. `npx merun-code` only helps people who already have Node: developers and collaborators, and cloud sessions, where Node is present. It is not the entry point for non-technical locals, who use the desktop app plus claude.ai plugins.

    Proposed contents: a single `merun-code` bin with these subcommands:
    - `doctor`.
    - `install-plugin`, which wraps `claude plugin install merun --marketplace merunga/merun-code`.
    - `init` / `adopt <folder>`, which scaffold from a profile.
    - `tunnel`, the relay agent, so sessions run a pinned `npx merun-code@<v> tunnel` instead of vendoring `agent.mjs`.

    Include the profile templates in the package. Keep dependencies minimal.

## Local machines

14. Installing Node, git and `gh` on macOS, Windows and Linux with the fewest prompts; whether a version manager is worth it for non-technical people.

    **Finding:** The current Node LTS is v26 (26.14.0 on the download page); v22 and v24 are still LTS ([download](https://nodejs.org/en/download), [releases](https://nodejs.org/en/about/previous-releases)). Corepack is no longer bundled from Node 25 ([nodejs/node#57663](https://github.com/nodejs/node/pull/57663)).

    - **Windows:**
      - winget ships with App Installer on Windows 11 and Windows 10 1809+, but can be missing until first login or until App Installer is updated ([winget](https://learn.microsoft.com/en-us/windows/package-manager/winget/)).
      - Commands: `winget install -e --id OpenJS.NodeJS.LTS` ([package managers](https://nodejs.org/en/download/package-manager/all)), `winget install --id Git.Git -e` ([git](https://git-scm.com/install/windows)) and `winget install --id GitHub.cli` ([gh](https://github.com/cli/cli/blob/trunk/docs/install_windows.md)).
      - Each install can show a UAC prompt, and a new terminal is needed afterwards.
    - **macOS:**
      - Git comes from the Xcode Command Line Tools (`xcode-select --install`) or Homebrew ([git](https://git-scm.com/install/mac)). That the `/usr/bin/git` stub opens the install dialog is Unverified: it is widely known, but no official page says it.
      - Node has an official `.pkg` installer. gh has a `.pkg` (unsigned) or `brew install gh` ([gh macOS](https://github.com/cli/cli/blob/trunk/docs/install_macos.md)).
      - Homebrew needs the CLT except for bottles on Apple Silicon ([Homebrew](https://docs.brew.sh/Installation)).
    - **Linux:** use the official gh apt/dnf repository; the Debian/Ubuntu 2.45/2.46 packages are broken ([gh Linux](https://github.com/cli/cli/blob/trunk/docs/install_linux.md)). Use NodeSource or distro packages for Node; distro packages lag. NodeSource commands are Unverified: the README fetched did not show them.
    - **Version managers:** Volta is officially unmaintained and recommends mise ([Volta](https://github.com/volta-cli/volta)). fnm needs a shell-profile line ([fnm](https://github.com/Schniz/fnm)). nvm was not checked.
    - **Claude Code** itself needs no Node: native installer or desktop app ([setup](https://code.claude.com/docs/en/setup), [desktop](https://code.claude.com/docs/en/desktop)).

    **Design implication:** do not use a version manager for non-technical people. Install system Node LTS with the official installer or winget, because projects pin their tooling in `package.json` and `engines` and run it via `npx` and lockfiles. `doctor` steps per platform:
    - **Windows:** three winget commands.
    - **macOS:** CLT (`xcode-select --install`, one dialog), then the Node `.pkg` and the gh `.pkg`. This avoids requiring Homebrew.
    - **Linux:** distro git, NodeSource Node, official gh repo.

    `doctor` explains each OS prompt before it appears. mise is the escape hatch for developers who need several Node versions.

## Tunnel

15. Multi-session relay design: subdomain vs path per session, per-session or per-project agent tokens, and whether Cloudflare Access (email one-time codes) is simpler than the current shared access key.

    **Finding:** Facts from Cloudflare's docs:
    - workers.dev gives one hostname per Worker (`<name>.<subdomain>.workers.dev`), with no wildcard below it ([workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)). Per-session subdomains therefore need a custom zone.
    - Custom Domains do not support wildcards, but routes do (`*.example.com/*`). Each hostname needs a proxied DNS record; whether one wildcard record is enough is Unverified ([routes](https://developers.cloudflare.com/workers/configuration/routing/routes/)).
    - Access can protect a Worker on workers.dev, routes and custom domains, either "Previews only" or "All traffic". WebSocket requests get a 403 under Worker-level Access ([Workers Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)).
    - One-time PIN codes are single-use and expire after 10 minutes ([one-time PIN](https://developers.cloudflare.com/cloudflare-one/identity/one-time-pin/)).
    - Zero Trust onboarding asks for payment details even on Free (question 2). The 50-seat Free limit is Unverified: the pricing page fetched did not show it.
    - Durable Objects on Free must be SQLite-backed; the current relay already uses `new_sqlite_classes`.

    A path per session on one hostname breaks static sites that use root-relative URLs (`/css/…`). The current relay reserves only `/__tunnel/`.

    **Design implication:**
    - **Routing:** keep one hostname per person on workers.dev. Choose the session with a launcher page at `/` that lists the live sessions and sets a cookie; the relay routes each request to that session's Durable Object, `idFromName(sessionId)`. This keeps root-relative URLs working without a custom domain. Use per-session subdomains only once Phase 5 adds a domain and a wildcard route.
    - **Tokens:** use one agent token per person, stored as a network secret for the relay host (question 5). The proxy injects it, so the token never enters the VM. The session ID comes from `CLAUDE_CODE_REMOTE_SESSION_ID`. Per-session tokens add a token-management step for no real gain, because every session belongs to the same person. Rotate the token with `wrangler secret put`.
    - **Viewer access:** keep the shared access key (form plus 7-day cookie) as the default, since Access needs a card and Zero Trust setup. Offer Cloudflare Access with one-time PIN as an opt-in upgrade for people who want email-based sharing.

## Summary

**Minimum manual steps (cannot be automated):**
1. Create a GitHub account: email verification and any bot challenge. Later, enroll in 2FA (TOTP first) when GitHub requires it.
2. Create a Cloudflare account: email verification.
3. Authorize the Claude GitHub App on claude.ai/code so it can see the project repository (or run `/web-setup` locally).
4. Add the `merunga/merun-code` marketplace at claude.ai/customize/plugins (one time; it syncs to all surfaces).
5. Install the Cloudflare GitHub App and connect the repository to Workers Builds. The Deploy to Cloudflare button does this in one guided flow for greenfield projects.
6. Create a Cloudflare API token from a pre-filled link, and paste it as a network secret in the cloud environment dialog. Same for the tunnel agent token. Alternatively, approve a `wrangler login --device` code each time.
7. Approve any environment allowlist change, and approve OS installer prompts (UAC, Xcode CLT) on local machines.

**Recommended authentication:**
- **GitHub, cloud:** the built-in GitHub proxy (Claude GitHub App). No token in the VM; REST only (`gh api`), no `gh pr` or GraphQL.
- **GitHub, local:** `gh auth login` (browser or device code).
- **Cloudflare, cloud:** a minimal-permission user API token stored as a network secret for `api.cloudflare.com`, never as a plain environment variable. Fallback: `wrangler login --device`. Production deploys need no token at all, because Workers Builds deploys from Git.
- **Cloudflare, local:** `wrangler login`.

**Top 3 friction risks:**
1. **Wrangler with network secrets** may not work, because it needs a token in the environment and it is unverified whether the proxy overrides its header. If it fails, cloud sessions need REST fallbacks or a device-code login each session.
2. **The plugin is not auto-installed in cloud sessions** from project settings; each person must add it on claude.ai once. A missing plugin also hides merun's own guidance, so the committed SessionStart hook must catch this.
3. **Greenfield repository creation and access:** cloud sessions cannot create repositories, and both the Claude and the Cloudflare GitHub Apps must see the new repository. The Deploy to Cloudflare button helps, but a non-technical person still juggles three consent screens on a phone. GitHub's later mandatory 2FA, triggered by releases, adds a delayed surprise.
