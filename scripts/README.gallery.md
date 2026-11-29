# Project activity data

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
