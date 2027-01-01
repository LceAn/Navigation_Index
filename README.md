# Navigation Index

[![Version](https://img.shields.io/badge/Version-1.9.0-blue)](https://github.com/LceAn/Navigation_Index/releases/tag/v1.9.0)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Live Demo](https://img.shields.io/badge/demo-www.lcean.com-5e6ad2)](https://www.lcean.com)

English · [简体中文](README.zh-CN.md)

**Personal website navigation landing page.** A quiet digital garden set in warm paper tones, with a full-height brush-edged landscape and a daily poem. One configuration file drives the site cards, categories and feature toggles, so the page can be forked and personalised without touching the layout code. It is plain static HTML, CSS and JavaScript with no build step, and switches between Chinese and English in place.

Live demo: [https://www.lcean.com](https://www.lcean.com). The [Project Gallery](https://projects.lcean.com/?lang=en) is a separate static site deployed from `projects/` on Cloudflare Pages. See the [product studio guide](scripts/README.gallery.md) for bilingual product pages, the offline preview and the maintenance desk.

## Find a project by task

Search the gallery for `MCP backlinks`, `Flask --json` or `Cron shared`. Versioned guides link to the release used in each example. For an offline preview run `node scripts/build-products.mjs --preview ../gallery-review` and open that new folder's `index.html`.

The [public JSON catalog](projects/catalog.json) is built with the product pages. Use it to check repository names, bilingual descriptions, fork attribution and selected releases. See [AGENTS.md](AGENTS.md) for maintenance steps.

## Preview

Desktop view:

![Desktop preview](https://github.com/user-attachments/assets/5bd0b4cb-1c81-4d21-88d6-2223de6a6526)

Mobile view:

![Mobile preview](https://github.com/user-attachments/assets/4518165b-347f-407b-be0b-f48153b49937)

Night mode:

![Night mode](https://github.com/user-attachments/assets/10d05248-0709-4aa7-a09c-6283603884fe)

## Features

- Bilingual interface: Chinese and English switch in place without reloading; the browser language is detected automatically, `?lang=zh` or `?lang=en` overrides it, and the choice is saved in `localStorage`.
- Day and night themes: one-click toggle with the preference remembered; the landscape artwork and the whole colour palette follow the active theme.
- Scroll-opened hero: the brush-edged landscape unfolds with scrolling and reverses cleanly; `prefers-reduced-motion` skips the animation.
- Config-driven cards: 16 destinations grouped into Life, Dev and Tools, with optional `featured` highlighting; the first two and last two cards are rendered wide.
- Resilient images: if the remote image host fails, a card falls back to the bundled local copy under `src/img/cards/`, then to a six-tone gradient background.
- Instant search and category filters: client-side filtering across card titles, descriptions, translated labels and URLs.
- Combine terms across languages, e.g. `photo 旅行`. Press `/` to search, then `Esc` to clear the query and again to clear the category. Cards can include an optional `keywords` array of aliases.
- Share a filter with `#directory?category=life&q=photo`. Link directly to `#about`, `#timeline` or `#more`. Back, Forward and reload restore the view. Search terms stay in the fragment and are included when you copy the link.
- Ambient widgets: daily poem (jinrishici API), visitor count (busuanzi) and visitor IP display, each controlled by a key in `config.features`.
- Sub-pages and extras: About, Timeline and More pages, a 404 page, and the standalone Project Gallery source in `projects/`.

## Tech Stack

| Layer | What it uses |
| --- | --- |
| Markup | HTML5 with a small translation layer in `src/js/i18n.js` |
| Styling | Plain CSS with custom properties for day/night palettes (`src/css/garden.css`, `src/css/redesign.css`) and a local icon font (`src/css/iconfont.css`) |
| Scripts | Native JavaScript ES modules: `redesign.js`, `i18n.js`, `hero-intro.js`, `curtain.js`; no framework and no build step |
| Fonts | Google Fonts (Inter, Noto Serif SC) plus the bundled typefaces in `src/ttf/` |
| Tests | Node.js built-in test runner |

## Project Structure

```
Navigation_Index/
├── index.html              # Main page
├── 404.html                # 404 page
├── src/
│   ├── cfg/
│   │   ├── config.js       # Main configuration (edit this)
│   │   └── CONFIG.md       # Configuration reference (Chinese)
│   ├── css/                # Stylesheets and icon font
│   ├── js/                 # Front-end modules (redesign.js, i18n.js, curtain.js, ...)
│   ├── b_html/             # Sub-pages: about, timeline, more
│   ├── img/                # Images and card artwork
│   └── ttf/                # Bundled typefaces
├── projects/               # Project Gallery static site (Cloudflare Pages)
├── scripts/                # Maintenance scripts for the gallery
├── tests/                  # Node test suite
├── Zd/                     # Standalone extra pages
├── CHANGELOG.md
├── ROADMAP.md
└── LICENSE
```

## Quick Start

The page uses ES modules, so serve it over HTTP rather than opening `index.html` from the filesystem.

```bash
git clone https://github.com/LceAn/Navigation_Index.git
cd Navigation_Index
python3 -m http.server 8000
```

Open `http://localhost:8000`. Any static file server works.

### GitHub Pages

1. Fork this repository (or push it to your own GitHub repository).
2. Go to **Settings** → **Pages** and set **Source** to **Deploy from a branch**.
3. Choose the `main` branch and the `/` (root) folder, then save.
4. The site is published at `https://yourusername.github.io/Navigation_Index`.

### Docker

```bash
docker run -d -p 80:80 -v "$(pwd):/usr/share/nginx/html:ro" nginx:alpine
```

Open `http://localhost`. The repository root is mounted read-only; rebuild or restart the container after changing files.

## Configuration

All options live in `src/cfg/config.js`; save the file and reload the page. The full field reference (in Chinese) is in [src/cfg/CONFIG.md](src/cfg/CONFIG.md).

### `site`

| Field | Purpose |
| --- | --- |
| `title` | Browser tab title and brand name |
| `description` | Page description used for SEO and social previews |
| `author` | Author name |
| `subtitle`, `welcome`, `intro` | Hero heading, welcome line and short introduction |
| `homepage` | Site URL linked in the footer |
| `beian` | ICP filing number shown in the footer |
| `copyright` | Footer copyright line; the year is completed automatically |
| `githubRepo` | GitHub repository URL used by the footer and version check |
| `version` | Current site version shown on the About page |

### `features`

| Key | Default | Effect |
| --- | --- | --- |
| `poetry` | `true` | Shows the daily poem loaded from the jinrishici API |
| `showIP` | `true` | Shows the visitor's IP address in the footer |
| `visitorCount` | `true` | Shows the busuanzi visitor counter in the footer |

`sakura` and `scanLight` are also present in `config.features` for legacy compatibility; the current page does not load those two effects.

### `weblists`

Each entry in `weblists` renders one card. `url`, `title` and `description` are shown on the card; `img_url` is the cover image; `alt` is its alternative text; `span` is the small corner label; `category` is one of `life`, `dev`, `tools`; `featured: true` adds the featured mark. Add an object to the array to add a card.

```javascript
weblists: [
    {
        url: 'https://example.com',
        alt: 'Example',
        img_url: 'https://example.com/thumb.webp',
        span: 'Tools',
        title: 'Example',
        description: 'Short description',
        category: 'tools',
        featured: false,
    },
]
```

`sidebarButtons` defines the floating buttons in the lower-right corner (`scrollToTop` or `goToLink` with an `href`), and `websites` holds shared entries read by the standalone pages under `Zd/`.

## Testing

```bash
node --test tests/*.test.mjs
node scripts/build-products.mjs --check
```

The suite checks the configuration and card data, local asset references, the bilingual dictionary, the curtain and hero animation math, and that the version badge in this README matches the release tag.

## Browser Support

| Browser | Support |
| --- | --- |
| Chrome, Edge (desktop and Android) | Supported |
| Firefox (desktop) | Supported |
| Safari (macOS and iOS) | Supported |

## Documentation

- [CHANGELOG.md](CHANGELOG.md) — release history
- [ROADMAP.md](ROADMAP.md) — future content and engineering plans (Chinese)
- [src/cfg/CONFIG.md](src/cfg/CONFIG.md) — configuration reference (Chinese)
- [LICENSE](LICENSE) — MIT license text

## License

MIT — see [LICENSE](LICENSE).

## Contributing

Issues and pull requests are welcome. For visual changes, please attach a screenshot.

## Contact

- GitHub: [@LceAn](https://github.com/LceAn)
- Blog: https://ae.lcean.com/
- Site: https://www.lcean.com/
