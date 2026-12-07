# Publish an existing repository with Cloudflare

Use this when the site's repository already exists: a site someone handed over to you, a fork, or a folder inside a larger repository.

1. In [dash.cloudflare.com](https://dash.cloudflare.com), open **Workers & Pages** › **Create** › **Import a repository**.
2. Connect GitHub if it asks, and pick the site's repository.
3. **Project name:** use the name in the site's `wrangler.jsonc` (Claude tells you which). They must match, or the build fails.
4. If the site lives in a folder of the repository, set **Root directory** (under advanced or build settings) to that folder, for example `sites/my-site`.
5. Keep the suggested build settings and press **Save and Deploy**.
6. Tell Claude the address Cloudflare shows at the end.

*Screenshots pending: import a repository, project name, root directory, final address.*
