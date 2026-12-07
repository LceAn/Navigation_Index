# Project activity data

## Maintenance desk

The private desk at `/maintenance/` requires the owner's Cloudflare Access
session. The Pages Worker verifies the signed Access assertion (issuer,
audience, expiry and RSA signature); preview hostnames fail closed. Private
repository names and metadata are never bundled or sent through Cloudflare. On
request the browser sends a fine-grained GitHub token directly to GitHub and
retains it only in memory. Metadata read-only is sufficient; use selected
repositories if possible. Local review plans can be backed up as JSON.

Before publishing, set the existing Access app's **public** issuer and audience
as `MAINTENANCE_ACCESS_ISSUER` and `MAINTENANCE_ACCESS_AUDIENCE`. Run
`node scripts/build-maintenance-access.mjs <archived-projects-directory>` on
the archive, then upload it to the existing Pages project. The source
placeholders deliberately deny private routes. Never put a GitHub token in
source, the static snapshot, or a Pages environment variable for this feature.

`node scripts/refresh-maintenance-snapshot.mjs` refreshes the public-only
offline snapshot. The public activity page and contribution API are unchanged.

## Public activity

The calendar uses the Cloudflare Pages Worker in `projects/_worker.js`. Only
`/api/contributions` invokes it. It fetches the logged-out GitHub profile
calendar without credentials, reuses a successful result for up to 30 seconds
at the edge, and labels older cached data if GitHub is unavailable. The activity
view checks on load, once a minute while visible, and on returning to the tab.

For the repository list and the calendar's bundled fallback, refresh the snapshot
manually:

Run from the repository root:

```sh
node scripts/refresh-gallery-activity.mjs
node --test tests/navigation.test.mjs
```

This refreshes `projects/activity/github.json` from the logged-out view of
LceAn's GitHub contribution calendar and GitHub's public repository API.
It needs no token and does not collect private repository names or copy GitHub
HTML into the site. Inspect and commit the updated snapshot, then deploy the
`projects/` subtree using Pages Direct Upload with Worker support. The
`_worker.js` and `_routes.json` files must be deployment configuration parts,
not static assets. If GitHub returns an incomplete or unrecognizable calendar,
the refresh fails without overwriting the prior snapshot.
