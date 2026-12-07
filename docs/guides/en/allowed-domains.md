# Let sessions reach your previews

Cloud sessions only reach the addresses their environment allows. To show you previews of each change, Claude needs your Cloudflare subdomain.

1. In the session, open the environment menu in the title bar, choose the environment, then **Edit**.
2. Under **Allowed domains**, add the line Claude gives you, for example `*.<your subdomain>.workers.dev`.
3. Leave **Allow package managers** ticked, and save. Running sessions follow the change within about a minute.

*Screenshots pending: environment menu, allowed domains field.*
