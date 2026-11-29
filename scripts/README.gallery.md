# Project activity snapshot

Run from the repository root:

```sh
node scripts/refresh-gallery-activity.mjs
node --test tests/navigation.test.mjs
```

This refreshes `projects/activity/github.json` from the logged-out view of
LceAn's GitHub contribution calendar and GitHub's public repository API.
It needs no token and does not collect private repository names or copy GitHub
HTML into the site. Inspect and commit the updated snapshot, then deploy the
`projects/` subtree to the existing Cloudflare Pages project. Visitors see
the saved snapshot date and do not make GitHub API requests when loading the
activity view. If the public calendar format changes or its response is
incomplete, the refresh fails without replacing the prior snapshot.
