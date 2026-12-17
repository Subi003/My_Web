# Portfolio API

This Cloudflare Worker keeps the GitHub token and private README content off the public GitHub Pages site. It syncs every 15 minutes, keeps new public repositories visible by default, and adds private repositories to the admin library hidden by default. A private repo's summary is published only after you explicitly turn on **Show on website**.

## Deployment

Cloudflare Workers Builds deploys this folder from the `main` branch. The Worker root directory is `/worker`, and Wrangler reads this folder's `wrangler.toml`. Pushes to `main` start a deployment. Production builds use `npx wrangler deploy`. Preview branch builds are disabled because preview URLs are disabled for this Worker.

The deployed API base is configured in the repository's root `api-config.js`. Cloudflare stores the GitHub token and session signing secret as encrypted Worker secrets. Never commit either secret or add the GitHub token to the website.

The Worker uses the `PORTFOLIO_KV` binding for the repository catalog, README cache, project settings, admin password, and sessions. The Wrangler configuration includes a 15-minute scheduled sync.

The first admin login is `admin` / `admin`. The admin page requires changing this password to at least 12 characters before repository controls unlock. Sessions expire after eight hours and the login endpoint rate-limits repeated failures. Admin access tokens stay in the browser tab's session storage; the GitHub token remains server-side.

## Repo visibility

- Repository metadata and README text are read by the Worker, including private repos, and stored in its private KV namespace.
- New public repos appear on the public Projects section by default.
- New private repos appear in Admin, hidden from public visitors by default. Mark a private project visible only if publishing its name and summary is intended. The source code and full README are never returned by the public endpoint.
- The scheduled sync discovers new repositories within 15 minutes. Use **Sync repositories** for an immediate refresh.

## README video drafts

The Admin page creates a short animated WebM overview in the browser using the project's README, description, language, and topics. It does not upload the README or video to a generation service. Review each draft before sharing it. Video export requires a browser with `MediaRecorder` WebM support.

## Local API development

Set a real KV namespace ID and local secrets before running `wrangler dev`. Do not commit `.dev.vars`. The deployed site's default password must be changed immediately after the first sign-in.
