import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import { runInNewContext } from "node:vm";
import config from "../src/cfg/config.js";
import { localizeTree, resolveLanguage, translate } from "../src/js/i18n.js";

const root = new URL("../", import.meta.url);
const read = (file) => readFile(new URL(file, root), "utf8");

test("all 16 destinations remain unique and use HTTPS", () => {
    assert.equal(config.weblists.length, 16);
    assert.equal(new Set(config.weblists.map((item) => item.url)).size, 16);
    for (const item of config.weblists) {
        assert.equal(new URL(item.url).protocol, "https:");
        assert.ok(item.title && item.description);
    }
    assert.ok(config.weblists.some((item) => item.url === "https://cd.lcean.com/"));
    assert.ok(!config.weblists.some((item) => new URL(item.url).hostname === "ctf.lcean.com"));
});

test("every card has a valid filter category", () => {
    const counts = { life: 0, dev: 0, tools: 0 };
    for (const item of config.weblists) {
        assert.ok(Object.hasOwn(counts, item.category));
        counts[item.category]++;
    }
    assert.deepEqual(counts, { life: 4, dev: 8, tools: 4 });
});

test("every R2 card image has an identical local fallback filename", async () => {
    for (const item of config.weblists) {
        let filename;
        if (item.img_url.startsWith("src/")) {
            filename = item.img_url.split("/").pop();
        } else {
            const url = new URL(item.img_url);
            assert.equal(url.hostname, "img.lcean.com");
            filename = url.pathname.split("/").pop();
        }
        const file = new URL(`src/img/cards/${filename}`, root);
        await access(file);
        const data = await readFile(file);
        if (filename === "projects.svg") {
            assert.match(data.toString(), /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
            continue;
        }
        assert.equal(data.subarray(0, 4).toString(), "RIFF");
        assert.equal(data.subarray(8, 12).toString(), "WEBP");
    }
});

test("all local homepage source references resolve", async () => {
    const html = await read("index.html");
    for (const match of html.matchAll(/(?:src|href)="(src\/[^"]+)"/g)) {
        await access(new URL(match[1].split("?")[0], root));
    }
    assert.match(html, /garden\.css\?\d{8}v\d+"/);
    assert.match(html, /redesign\.js\?\d{8}v\d+"/);
});

test("timeline records the project gallery and keeps previous milestones", async () => {
    const timeline = await read("src/b_html/timeline.html");
    const dates = [...timeline.matchAll(/datetime="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(dates.slice(0, 8), ["2026-11-29", "2026-11-26", "2026-11-09", "2026-10-25", "2026-10-24", "2026-10-21", "2026-10-20", "2026-08-30"]);
    assert.equal(dates.length, 34);
});

test("homepage IDs are unique and required controls exist", async () => {
    const html = await read("index.html");
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ["site-search", "filter-status", "directory-tools", "dynamic-content"]) {
        assert.ok(ids.includes(id));
    }
    assert.match(html, /aria-live="polite"/);
    assert.match(html, /class="skip-link"/);
});

test("theme icons are inline SVG and never require an external icon font", async () => {
    const html = await read("index.html");
    assert.doesNotMatch(html, /Material\+Symbols|>light_mode<|>dark_mode</);
    assert.equal([...html.matchAll(/<svg class="theme-icon /g)].length, 4);
});

test("displayed version and documentation agree with the current release", async () => {
    assert.equal(config.site.version, "1.8.0");
    for (const file of ["README.md", "README.en.md"]) {
        assert.ok((await read(file)).includes(`releases/tag/v${config.site.version}`));
    }
    assert.ok((await read("CHANGELOG.md")).includes(`(v${config.site.version})`));
});

test("language selection respects explicit links and ignores invalid stored values", () => {
    assert.equal(resolveLanguage("zh", "en", "en-US"), "zh");
    assert.equal(resolveLanguage(null, "en", "zh-CN"), "en");
    assert.equal(resolveLanguage(null, "invalid", "zh-TW"), "zh");
    assert.equal(resolveLanguage(null, null, "en-GB"), "en");
});

test("localization restores original text without disturbing explicitly tagged content", () => {
    const text = { nodeType: 3, data: " 浏览站点 " };
    const poem = { nodeType: 3, data: "。" };
    const tagged = { nodeType: 1, matches: () => true, childNodes: [poem] };
    const root = { nodeType: 1, matches: () => false, getAttribute: () => null, childNodes: [text, tagged] };
    localizeTree(root, "en");
    assert.equal(text.data, " Browse sites ");
    assert.equal(poem.data, "。");
    localizeTree(root, "zh");
    assert.equal(text.data, " 浏览站点 ");
    assert.equal(translate("constructor", "en"), "constructor");
});

test("both header surfaces expose the same native language buttons", async () => {
    const html = await read("index.html");
    for (const language of ["zh", "en"]) {
        assert.equal([...html.matchAll(new RegExp(`<button type="button" data-language="${language}"`, "g"))].length, 2);
    }
    assert.doesNotMatch(html, /createNavLangBtn|nav-lang-toggle|setTimeout\(retry/);
});

test("the standalone gallery ships local assets and only links to public repositories", async () => {
    const html = await read("projects/index.html");
    const entries = [...html.matchAll(/<article class="project [^"]+" id="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(entries, ["assets", "local", "components", "rss", "tokens"]);
    assert.match(html, /rel="canonical" href="https:\/\/projects\.lcean\.com\/"/);
    for (const match of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) {
        await access(new URL(`projects/${match[1].split("?")[0]}`, root));
    }
    const repos = [...html.matchAll(/href="https:\/\/github\.com\/LceAn\/([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(repos, ["LocalNavigationPage", "BOT_list", "RSS-Reader", "TokenTracker"]);
    assert.equal([...html.matchAll(/class="availability"/g)].length, 1);
    const card = config.weblists.find(item => item.url === "https://projects.lcean.com/");
    assert.equal(card.passLanguage, true);
    assert.equal(translate(card.title, "en"), "Project Gallery");
});

test("gallery follows the system until a theme is chosen, and retains that choice", async () => {
    const code = await read("projects/theme.js");
    const stored = new Map([["projectTheme", "invalid"]]);

    function load(matches, storage = stored) {
        const root = { dataset: {}, lang: "zh-CN" };
        const meta = { content: "" };
        const events = {};
        const system = {
            matches,
            addEventListener(_event, run) { this.changed = run; }
        };
        const toggle = {
            hidden: true,
            setAttribute(_name, label) { this.label = label; },
            addEventListener(_event, run) { this.click = run; }
        };
        runInNewContext(code, {
            document: {
                documentElement: root,
                querySelector: selector => selector === ".theme-toggle" ? toggle : meta,
                addEventListener: (name, run) => { events[name] = run; }
            },
            matchMedia: () => system,
            localStorage: {
                getItem: key => storage.get(key),
                setItem: (key, value) => storage.set(key, value)
            }
        });
        return { root, meta, events, system, toggle };
    }

    const view = load(false);
    assert.equal(view.root.dataset.theme, "light");
    assert.equal(view.meta.content, "#edf4f0");
    view.events.DOMContentLoaded();
    assert.equal(view.toggle.hidden, false);
    assert.equal(view.toggle.label, "切换到夜间模式");
    view.system.matches = true;
    view.system.changed();
    assert.equal(view.root.dataset.theme, "dark");
    view.toggle.click();
    assert.equal(view.root.dataset.theme, "light");
    assert.equal(stored.get("projectTheme"), "light");
    view.system.changed();
    assert.equal(view.root.dataset.theme, "light");
    view.root.lang = "en";
    view.events.projectlanguagechange();
    assert.equal(view.toggle.label, "Switch to dark mode");
    assert.equal(load(true).root.dataset.theme, "light");

    const noStorage = load(true, {
        get() { throw new Error("Storage blocked"); },
        set() { throw new Error("Storage blocked"); }
    });
    noStorage.events.DOMContentLoaded();
    noStorage.toggle.click();
    assert.equal(noStorage.root.dataset.theme, "light");
});

test("the secondary navigation retains its original Sakura stylesheet and layout", async () => {
    const base = new URL("Zd/Sakuramain/", root);
    const html = await read("Zd/Sakuramain/index.html");
    assert.match(html, /<canvas id="sakura"/);
    assert.match(html, /无论你成功与否/);
    assert.match(html, /id="sakura_point_vsh"/);
    assert.doesNotMatch(html, /ConsoleBan|src="1\.jpg"|id="sites"|id="tools"/);
    const css = await readFile(new URL("assets/css/main.css", base));
    assert.equal(createHash("sha256").update(css).digest("hex"), "643f65e6e8815197ca6842d93f7cbbee844963c2721b34c99ee9e55d33951af9");
    for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
        if (/^(?:https?:|mailto:|#)/.test(match[1])) continue;
        await access(new URL(match[1].split("?")[0], base));
    }
});
