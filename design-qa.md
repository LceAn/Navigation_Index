# Design QA

## Current baseline — 2026-10-20

The older reference comparison below is archived. The current design is a
digital garden: warm paper and forest green, an editorial two-line heading,
framed day/night landscape, two featured image cards and a three-column directory.
`garden.css` provides the visual layer on top of the existing content-page styles.

- Preserved all 14 destinations, original card artwork and CloudDrive2.
- Desktop 1280×720 and mobile 390×844 visually reviewed in both themes.
- 320px and 768px layouts checked for horizontal overflow: none.
- Three categories, case-insensitive search, empty-state reset and all three content pages verified.
- Timeline: 28 entries; About: four aggregate honor badges; More: three resources.
- All 14 images loaded normally. With R2 requests intentionally blocked, all 14
  fell back to same-origin Pages artwork with no broken images.
- Reduced-motion emulation confirmed negligible transition durations; no
  card entrance observer or per-frame hero animation remains.
- Browser console before deliberate failure simulation: no warnings or errors.
- Static integrity checks: `node --test tests/navigation.test.mjs`.
- Theme and content-page symbols are inline SVG, including when external fonts fail.
- No infrastructure, DNS, Access or third-party service settings changed.

## Archived visual reference — July 2026

- Source visual truth:
  - `C:\Users\ccvuv\.codex\generated_images\019f6ad7-22af-7a20-b4f4-737ac538cc1d\call_VNpIPAxeLG3hrnCYxVzdbxHY.png`
  - `C:\Users\ccvuv\.codex\generated_images\019f6ad7-22af-7a20-b4f4-737ac538cc1d\call_Dtzt5KCvPChMw504AP6IyKoH(1).png` (final header reference)
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\21-about.png` (About layout before privacy-focused content revision)
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\32-about-private-honors-viewport.png` (About layout before continuous-flow redesign)
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\28-header-visible-desktop.png` (scroll transition before seamless-surface revision)
- Normalized source composite:
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\source-composite.png`
- Implementation screenshot:
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\38-about-redesign-desktop.png`
- Viewport: `1440 × 1024`
- State: desktop, light theme, About view, header visible
- Full-view comparison evidence:
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\qa-about-flow-redesign-final.png`
- Focused comparison evidence:
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\qa-scroll-transition-final.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\qa-scroll-sequence-final.png`
- Responsive evidence:
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\22-header-mobile.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\23-about-mobile.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\27-header-hidden-mobile.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\28-header-visible-mobile.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\33-about-private-honors-mobile-viewport.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\39-about-redesign-mobile.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\41-about-redesign-mobile-full.png`
- Supporting-state evidence:
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\20-directory-label.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\16-footer-feedback.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\18-footer-feedback-mobile.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\21-about.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\21-timeline.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\21-more.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\24-about-dark.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\25-timeline-dark.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\26-more-dark.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\31-about-private-honors-dark.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\34-seam-top.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\35-seam-middle.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\36-seam-near-directory.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\37-directory-seam-final.png`
  - `C:\Users\ccvuv\.codex\visualizations\2026\07\16\019f6ad7-22af-7a20-b4f4-737ac538cc1d\navigation-index-implementation\40-about-redesign-dark.png`

## Findings

No actionable P0, P1, or P2 differences remain.

- Fonts and typography: the serif headline, local brush-script accent, compact navigation type, weights, wrapping, and hierarchy match the accepted direction. The implementation intentionally uses a shorter one-line headline per the user's later simplification request.
- Spacing and layout rhythm: the first screen occupies the complete viewport with no reserved header strip. The hero and directory now use the same paper surface with no border between them. Hero copy and art recede gently during scroll, the cue fades away, and the fixed header waits until the reader reaches the final portion of the hero before appearing. About now follows one horizontal reading flow instead of a sticky sidebar/card split. The integrated footer is 47px on desktop and 50px on mobile. Desktop and mobile have no horizontal overflow.
- Colors and visual tokens: the warm paper surface, amber brush title, ink text, restrained cobalt accent, sunrise palette, and dark-theme tokens are consistent with the reference.
- Image quality and asset fidelity: dedicated day and night raster hero assets are used, with a real alpha brush-mask asset and a separate transparent brush-stroke underline asset. The landscape subject and right-edge layout match the selected art direction. The independent generated landscape has a slightly darker, denser cliff than the mock; this is an accepted P3 asset variation rather than a structural mismatch.
- Copy and content: the first screen contains the approved minimal copy plus one low-contrast supporting sentence. Poetry loads dynamically from the original Jinrishici integration with a static fallback. The original 14 configured destinations remain available below the fold. Timeline and More preserve their prior information. About retains the biography, contact details, social links, privacy-safe honor totals, and version data while presenting them in a calmer continuous profile.
- Icons: GitHub and theme controls use icon fonts already present in the project or Material Symbols; no handcrafted SVG or CSS illustration substitutes were introduced.
- Interaction and accessibility: the header is hidden and inert on initial load, slides into view after the reader leaves the top of the page, and becomes hidden and inert again after returning to the top. About, Timeline, More, return-to-directory, theme switching, logo/home navigation, scroll cue, destination links, dynamic poetry, visitor totals, unique-visitor totals, and IP display work. While the header is hidden, keyboard order begins with the visible scroll cue; after reveal, the navigation controls return to the focus order. Visible focus styling, semantic controls, labels, alt text, reduced-motion handling, and mobile reflow are present.

## Comparison History

### Iteration 1

- Earlier evidence: `01-home-desktop.png`, `02-directory-desktop.png`
- Findings:
  - P2: the landscape mask began too far to the right and hid the sun.
  - P2: the return-to-directory control was visible in the default directory state.
  - P2: the mobile poem was clipped.
- Fixes:
  - Expanded and repositioned the masked landscape region.
  - Added an explicit `[hidden]` rule for the return control.
  - Removed the poem from the narrowest mobile breakpoint.

### Iteration 2

- Earlier evidence: `06-home-desktop-v3.png`, `qa-full-comparison.png`
- Findings:
  - P2: the landscape still occupied less horizontal space than the approved reference.
- Fixes:
  - Increased the desktop art region to `92vw` with a `1380px` cap.
  - Repositioned the image crop to retain the sun, coastline, and dominant right-side cliff.
- Post-fix evidence: `13-home-desktop-v5.png`, `qa-full-comparison-final.png`

### Iteration 3

- User feedback:
  - Remove the visually dominant digital-entry heading.
  - Restore dynamic poetry.
  - Replace the straight underline with a brush mark.
  - Add one quiet supporting sentence under the headline.
  - Compress the footer and restore visitor/IP data on the right.
- Fixes:
  - Hid the directory heading in the default card view and reduced top padding.
  - Restored the local Jinrishici integration with dynamic source metadata and fallback copy.
  - Added a project-bound transparent raster brush asset.
  - Added a 15px low-contrast supporting sentence.
  - Rebuilt the footer as a 47px integrated row with copyright/ICP on the left and PV/UV/IP on the right.
- Post-fix evidence: `14-home-feedback.png`, `15-directory-feedback.png`, `16-footer-feedback.png`, `qa-full-feedback-final.png`

### Iteration 4

- User feedback:
  - Reduce the header height and the visual scale of the LceAn brand.
  - Make the light/dark control feel native to the header.
  - Restore the More entry.
  - Redesign About and Timeline while preserving their previous information.
  - Restore the small blue English label above the directory instead of leaving that area blank.
- Fixes:
  - Reduced the header to `60px` desktop and `56px` mobile, with a smaller wordmark, logo, navigation spacing, GitHub control, and theme control.
  - Replaced the detached pill-like theme treatment with an unboxed icon control and a restrained hover/focus surface.
  - Added More to the primary navigation and rebuilt its content as a compact resource list.
  - Rebuilt About as a profile-and-record composition and Timeline as year-grouped history, retaining the original biography, achievements, links, version information, and events.
  - Added `LCEAN · PERSONAL INDEX` as the sole section label above the destination grid.
- Post-fix evidence: `19-header-home.png`, `20-directory-label.png`, `21-about.png`, `21-timeline.png`, `21-more.png`, `22-header-mobile.png`, `23-about-mobile.png`, `qa-full-navigation-final.png`, `qa-header-navigation-final.png`

### Iteration 5

- User feedback:
  - Hide the header when the site is first opened.
- Fixes:
  - Converted the header from an always-present sticky row to a fixed reveal layer.
  - Removed the header from the initial visual and keyboard interaction state using opacity, visibility, pointer-events, `inert`, and `aria-hidden`.
  - Added a scroll-aware reveal that slides the header in after the reader moves down the page and hides it again on return to the top.
  - Expanded the hero from `calc(100svh - header)` to the full `100svh`.
  - Added directory scroll offset so the revealed header never covers the section label or loaded page content.
- Post-fix evidence: `27-header-hidden-desktop.png`, `28-header-visible-desktop.png`, `27-header-hidden-mobile.png`, `28-header-visible-mobile.png`, `qa-full-header-hidden-final.png`, `qa-header-reveal-states-final.png`

### Iteration 6

- User feedback:
  - Remove identifiable award details from About and replace them with privacy-safe category totals presented like restrained medals.
- Fixes:
  - Removed every event name, date, region, stage, and ranking from the About fragment.
  - Aggregated the previous records into four broad categories: network security, data technology, software development, and professional certification.
  - Replaced the chronological list with four compact badge cards using the existing Material Symbols icon system and `× N` totals.
  - Added an explicit privacy note explaining that only fields and cumulative counts are displayed.
  - Changed the badge grid from two columns on desktop to one column on mobile.
- Post-fix evidence: `29-about-private-honors-desktop.png`, `30-about-private-honors-mobile.png`, `31-about-private-honors-dark.png`, `32-about-private-honors-viewport.png`, `33-about-private-honors-mobile-viewport.png`, `qa-about-private-honors-final.png`, `qa-about-honors-focused-final.png`

### Iteration 7

- User feedback:
  - Redesign the About view because the sidebar-card composition felt unattractive.
  - Make scrolling from the opening hero into the directory feel less divided.
- Fixes:
  - Removed the sticky resume-style sidebar and large shadowed profile card.
  - Rebuilt About as a continuous horizontal profile: avatar and biography, lightweight social links, a three-column contact strip, one-row honor badges, and a compact version strip.
  - Preserved the existing biography, contact details, social links, privacy-safe honor totals, and repository/version behavior.
  - Unified the hero and directory backgrounds and removed the section border.
  - Delayed header reveal until the final portion of the hero instead of revealing near the beginning of the scroll.
  - Added restrained scroll-progress opacity and position adjustments to the hero copy, landscape, and explore cue, with reduced-motion fallback.
- Post-fix evidence: `34-seam-top.png`, `35-seam-middle.png`, `36-seam-near-directory.png`, `37-directory-seam-final.png`, `38-about-redesign-desktop.png`, `39-about-redesign-mobile.png`, `40-about-redesign-dark.png`, `41-about-redesign-mobile-full.png`, `qa-about-flow-redesign-final.png`, `qa-scroll-transition-final.png`, `qa-scroll-sequence-final.png`

## Follow-up Polish

- P3: a future pass could create a tighter transparent crop of the existing star logo to reduce its visible ray field by a few pixels.
- P3: the generated hero cliff is slightly darker than the mock, but remains consistent with the requested sunrise palette and improves poem contrast.

## Verification

- Browser: headless Microsoft Edge, user-authorized.
- Primary interactions tested: initial header-hidden state, delayed scroll-triggered header reveal, scroll-progress hero exit, return-to-top header dismissal, inert/focus behavior, directory anchor offset, theme toggle, About, Timeline, More, return to directory, logo/home navigation, destination link attributes, dynamic poetry, Busuanzi totals, and IP lookup.
- Privacy-content verification: the rendered About view contains four aggregate badges and no prior event name, date, region, competition stage, or ranking text.
- Scroll-continuity verification: hero and directory resolve to the same background color, the directory has no top border, and the anchor stops exactly below the revealed header on desktop and mobile.
- Console errors: none.
- Dynamic-data evidence: poem and source changed from fallback; PV, UV, and IP populated successfully.
- Mobile viewport: `390 × 844`; no horizontal overflow; second screen begins at `844px`; footer height is `50px`.

final result: passed

## Directory and page navigation · 2026-12-31

Tested in Chrome at 320, 390, 768 and 1340 px with reduced motion and external requests blocked. Checked direct links, mixed-language filters, switching language, reload on a subpage, Back and Forward, keyboard reset, card reuse and viewport overflow. The 390 px dark view uses a full-width card for a single result. The desktop header uses the local GitHub mark from `Zd/Sakuramain/images/svg/github.svg`.
