# Portfolio API

This Cloudflare Worker keeps the GitHub token and private README content off the public GitHub Pages site. It syncs every 15 minutes, keeps new public repositories visible by default, and adds private repositories to the admin library hidden by default. A private repo's summary is published only after you explicitly turn on **Show on website**.

## Deploy once

1. Install Node.js and Wrangler: `npm install --global wrangler`, then run `wrangler login`.
2. Create a Workers KV namespace: `wrangler kv namespace create PORTFOLIO_KV`. Copy the returned ID into `wrangler.toml` in place of `REPLACE_WITH_CLOUDFLARE_KV_NAMESPACE_ID`.
3. From this folder, deploy with `wrangler deploy`.
4. Add a GitHub fine-grained personal access token as a Worker secret named `GITHUB_TOKEN`. Grant it **Metadata: read-only** and **Contents: read-only** for the `Subi003` repositories. Keep the token in the Worker secret store; never add it to this repository or `api-config.js`.
5. Add a random signing secret: `wrangler secret put SESSION_SECRET` (use a long random value, not the admin password).
6. Copy the deployed `*.workers.dev` address into `api-config.js` as `window.PORTFOLIO_API_BASE` and publish that change to GitHub Pages.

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
