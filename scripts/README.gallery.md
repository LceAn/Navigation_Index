# Product studio and project activity

The catalogue and individual product pages are static, bilingual and hosted
under `projects/`. The generator does not depend on a framework or contact
GitHub. Do not edit the generated index, product HTML, sitemap or
`projects/activity/products.js` directly.

## Updating the public catalogue

1. Refresh the public activity snapshot (below), then check the new repository
   names and public visibility. Confirm the upstream for forks. Do not use
   private files, real ledgers, addresses, tokens or unreleased customer data.
2. Edit [catalogue.mjs](products/catalogue.mjs). Keep slugs stable and preserve
   legacy fragment IDs with `anchor`. Text pairs are Chinese, then English,
   separated by a vertical bar. Write three product-specific scenarios and
   verify any release or live-site CTA. Design a product-specific opening and tour
   in [stories.mjs](products/stories.mjs) or [workshops.mjs](products/workshops.mjs).
   The build intentionally rejects missing stories. Keep sample interactions
   local in `projects/stories.js`, separate from product screenshots.
   Captures, source commits and review guidelines: [SCREENS.md](products/SCREENS.md).
   Catalogue artwork and prompts: [ART.md](products/ART.md).
3. Run the following from the repository root (Node 22.18+). Review the generated
   changes. The build refuses missing, extra, duplicate or unreviewed entries.

```sh
node scripts/build-products.mjs
node scripts/build-products.mjs --check
node --test tests/*.test.mjs
```

Use `node scripts/build-products.mjs --preview <new-directory>` for an
offline review copy. Open its index.html. Only public pages and their local assets
are bundled. Activity and maintenance links go to the deployed origin.
Do not use the offline copy as the production upload.

For review, the owner’s **Needs page** tab compares public repository names
with the generated index, in the browser. Private, archived, disabled and
profile repositories never need publication. A missing page is only a reminder,
not permission to publish. Tracking and review-plan records remain local to
the owner’s browser.


## Public JSON index

`projects/catalog.json` is generated with the product pages. The schema has version 1, owner `LceAn` and one item per reviewed public repository. Each item supplies `name`, a stable `slug`, `upstream` (or null) and a bilingual `description`. Resolve the product at `products/<slug>/`. A selected example may include an optional `guide` with a verified release `tag` and full commit `revision`. Use the tag for the example, even if another release is newer. Do not infer a release from the snapshot date.

The generator outputs only selected fields and rejects duplicates, unexpected visibility and mismatched forks. The public activity snapshot is required. The owner's desk is never a publication source. For a versioned example, the two languages, release and revision match the corresponding public profile record. From a sibling LceAn profile checkout, run `python tools/catalog.py --check --gallery ../Navigation_Index/projects/catalog.json` to verify the two directories offline.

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

The calendar uses the Cloudflare Pages Worker in `projects/_worker.js` at
`/api/contributions`, separate from the protected desk routes. It fetches the logged-out GitHub profile
calendar without credentials, reuses a successful result for up to 30 seconds
at the edge, and labels older cached data if GitHub is unavailable. The activity
view checks on load, once a minute while visible, and on returning to the tab.

For the repository list and the calendar's bundled fallback, refresh the snapshot
manually:

Run from the repository root:

```sh
node scripts/refresh-gallery-activity.mjs
node scripts/refresh-maintenance-snapshot.mjs
```

This refreshes `projects/activity/github.json` from the logged-out view of
LceAn's GitHub contribution calendar and GitHub's public repository API.
It needs no token and does not collect private repository names or copy GitHub
HTML into the site. Inspect the updated snapshots and regenerate the catalogue before committing. Deploy the
`projects/` subtree using Pages Direct Upload with Worker support. The
`_worker.js` and `_routes.json` files must be deployment configuration parts,
not static assets. If GitHub returns an incomplete or unrecognizable calendar,
the refresh fails without overwriting the prior snapshot.
