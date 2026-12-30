import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import { runInNewContext } from "node:vm";
import worker, { parseContributions, serveContributions, verifyMaintenanceJWT, fetchPublicRepositories } from "../projects/_worker.js";
import { classify, normalizePlans, orderRows, privateRepository } from "../projects/maintenance/model.mjs";
import config from "../src/cfg/config.js";
import { localizeTree, resolveLanguage, translate } from "../src/js/i18n.js";
import { opening } from "../src/js/curtain.js";
import { startHeroIntro } from "../src/js/hero-intro.js";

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

test("timeline records the landscape reveal and keeps previous milestones", async () => {
    const timeline = await read("src/b_html/timeline.html");
    const dates = [...timeline.matchAll(/datetime="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(dates.slice(0, 12), ["2026-12-14", "2026-12-07", "2026-11-30", "2026-11-29", "2026-11-29", "2026-11-26", "2026-11-09", "2026-10-25", "2026-10-24", "2026-10-21", "2026-10-20", "2026-08-30"]);
    assert.equal(dates.length, 38);
});

test("hero leads to the directory without duplicating the three bookmarked sites", async () => {
    const html = await read("index.html");
    const hero = html.match(/<section class="hero"[^]*?<\/section>/)[0];
    assert.doesNotMatch(hero, /href="https?:|hero-actions|data-gallery-link/);
    assert.deepEqual(config.weblists.filter(site => site.featured).map(site => site.title),
        ["技术博客", "时光相册", "项目展厅"]);
    assert.equal(translate("精选站点", "en"), "Featured site");
    assert.equal(translate("浏览全部站点", "en"), "Browse all sites");
    assert.match(html, /class="explore-link" href="#directory"/);
});

test("each gallery preview has an example label and a public catalogue link", async () => {
    const html = await read("projects/index.html");
    const keys = [...html.matchAll(/aria-controls="preview-([\w-]+)"/g)].map(m => m[1]);
    assert.deepEqual(keys, ["tokens", "rss", "components"]);
    for (const key of keys) {
        const preview = html.split('id="preview-' + key + '"')[1].split("</section>")[0];
        assert.ok(preview.includes('data-source="' + key + '"'));
        assert.match(preview, /data-en="Sample data">示例数据</);
        const entry = html.split('id="' + key + '"')[1].split("</article>")[0];
        assert.match(entry, /class="project-link" href="https:\/\/github\.com\/LceAn\//);
    }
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
    assert.equal(config.site.version, "1.8.1");
    for (const file of ["README.md", "README.zh-CN.md"]) {
        assert.ok((await read(file)).includes(`releases/tag/v${config.site.version}`));
    }
    assert.ok((await read("CHANGELOG.md")).includes(`(v${config.site.version})`));
});

test("the scroll opening reverses exactly, never stalls and preserves both anchors", () => {
    assert.deepEqual(opening(-1), opening(0));
    assert.deepEqual(opening(2), opening(1));
    assert.equal(opening(0).travel, 0);
    assert.equal(opening(1).travel, 1);
    assert.equal(opening(0).opacity, 1);
    assert.equal(opening(1).opacity, 0);
    assert.equal(opening(0).lead, 0);
    assert.equal(opening(1).lead, 0);
    const frames = Array.from({ length: 101 }, (_, i) => opening(i / 100));
    for (let i = 1; i < frames.length; i++) {
        const now = frames[i], before = frames[i - 1];
        assert.ok(now.travel > before.travel && now.opacity <= before.opacity);
        assert.ok(now.verse <= now.opacity);
        assert.ok(i / 100 + now.lead > (i - 1) / 100 + before.lead);
    }
    frames.reverse().forEach((frame, i) => assert.deepEqual(frame, opening((100 - i) / 100)));
});

test("all cover descriptions have English labels and concise text", () => {
    for (const site of config.weblists) {
        assert.doesNotMatch(translate(site.description, "en"), /[\p{Script=Han}]/u);
        assert.ok(site.description.length <= 20);
    }
});

test("homepage only arms the unroll for top-of-page visits with motion enabled", async () => {
    const html = await read("index.html");
    const css = await read("src/css/garden.css");
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
    function visit({ hash = "", type = "navigate", motion = true } = {}) {
        let reset;
        const root = { dataset: {} };
        runInNewContext(script, {
            document: { documentElement: root },
            location: { hash },
            performance: { getEntriesByType: () => [{ type }] },
            matchMedia: () => ({ matches: motion }),
            setTimeout: fn => { reset = fn; }
        });
        return { root, reset };
    }
    const normal = visit();
    assert.equal(normal.root.dataset.heroIntro, "armed");
    normal.reset();
    assert.equal(normal.root.dataset.heroIntro, undefined);
    assert.equal(visit({ hash: "#directory" }).root.dataset.heroIntro, undefined);
    assert.equal(visit({ motion: false }).root.dataset.heroIntro, undefined);
    assert.equal(visit({ type: "back_forward" }).root.dataset.heroIntro, undefined);
    assert.match(css, /@media \(prefers-reduced-motion: no-preference\)[\s\S]*garden-unroll-wide/);
    assert.doesNotMatch(css, /garden-art-reveal/);
});

test("landscape unroll waits for the active image and does not replay after input", async () => {
    function setup({ dark = false, reduced = false } = {}) {
        const root = { dataset: { heroIntro: "armed" }, classList: { contains: () => dark } };
        const view = new EventTarget();
        const doc = new EventTarget();
        const art = new EventTarget();
        let decode;
        let selected;
        const image = Object.assign(new EventTarget(), { naturalWidth: 1536, decode: () => new Promise(resolve => { decode = resolve; }) });
        const motion = Object.assign(new EventTarget(), { matches: reduced });
        const callbacks = new Set();
        art.querySelector = selector => { selected = selector; return image; };
        doc.querySelector = () => art;
        Object.assign(view, {
            document: doc, location: { hash: "" }, scrollY: 0, matchMedia: () => motion,
            setTimeout(fn) { callbacks.add(fn); return fn; }, clearTimeout(fn) { callbacks.delete(fn); }
        });
        startHeroIntro(root, view);
        return { root, view, art, callbacks, decode: () => decode(), selected };
    }

    const ready = setup({ dark: true });
    assert.equal(ready.selected, ".hero-image-night");
    assert.equal(ready.root.dataset.heroIntro, "armed");
    ready.decode();
    await Promise.resolve();
    assert.equal(ready.root.dataset.heroIntro, "playing");
    ready.art.dispatchEvent(Object.assign(new Event("animationend"), { animationName: "garden-unroll-wide" }));
    assert.equal(ready.root.dataset.heroIntro, undefined);
    assert.equal(ready.callbacks.size, 0);

    const interrupted = setup();
    interrupted.view.dispatchEvent(new Event("pointerdown"));
    interrupted.decode();
    await Promise.resolve();
    assert.equal(interrupted.root.dataset.heroIntro, undefined);
    assert.equal(setup({ reduced: true }).root.dataset.heroIntro, undefined);
    const slow = setup();
    for (const fn of slow.callbacks) fn();
    assert.equal(slow.root.dataset.heroIntro, undefined);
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

test("About groups by the actual round, not by 全国 in the event title", async () => {
    const html = await read("src/b_html/about.html");
    const section = html.match(/<section aria-labelledby="about-awards">([^]*?)<\/section>/)[1];
    const groups = [...section.matchAll(/<ul [^>]*aria-labelledby="([^"]+)"[^>]*>([^]*?)<\/ul>/g)];
    const results = groups.map(([, id, body]) => {
        const title = section.match(new RegExp(`<h4 id="${id}">([^<]+)</h4>`))[1];
        const rows = [...body.matchAll(/<li\b[^>]*>([^]*?)<\/li>/g)].map(match =>
            match[1].replace(/<[^>]*>/g, " ").trim().replace(/\s+/g, " "));
        return [title, translate(title, "en"), rows];
    });
    assert.deepEqual(results, [
        ["国赛", "National", [
            "三等奖 全国职业院校技能大赛 大数据技术与应用 · 高职组团体赛 2021"
        ]],
        ["省赛", "Provincial", [
            "一等奖 全国大学生信息安全竞赛 安徽省赛 · 网络攻防赛道 2021",
            "三等奖 安徽省大学生网络与分布式系统创新设计大赛 2021",
            "三等奖 安徽省大数据与人工智能应用竞赛 作品赛 2021",
            "省赛获奖 安徽省大学生网络攻防赛 2020"
        ]],
        ["专项邀请赛", "Invitational", [
            "三等奖 “中国电信杯”安徽省高校网络安全邀请赛 2021"
        ]]
    ]);
    const experience = html.match(/aria-labelledby="about-experience">([^]*?)<\/section>/)[1];
    assert.match(experience, /华东北分区赛/);
    assert.match(experience, /1\+X Web 前端开发/);
    assert.match(experience, /电信行业网络安全管理/);
    assert.doesNotMatch(experience, /等奖|获奖/);
});

test("About translates visible text, keeps the version hooks and links to existing gallery sections", async () => {
    const html = await read("src/b_html/about.html");
    const gallery = await read("projects/index.html");
    for (const text of html.split(/<[^>]+>/).filter(value => /[\p{Script=Han}。]/u.test(value))) {
        assert.doesNotMatch(translate(text, "en"), /[\p{Script=Han}。]/u, text);
    }
    for (const id of ["local-version", "remote-version", "version-status"]) {
        assert.equal(html.split('id="' + id + '"').length, 2);
    }
    const targets = [...html.matchAll(/href="https:\/\/projects\.lcean\.com\/#([\w-]+)"/g)];
    assert.ok(targets.length > 0);
    for (const [, id] of targets) assert.ok(gallery.includes('id="' + id + '"'));
    assert.doesNotMatch(html, /mailto:|linkedin\.com|twitter\.com|\.xlsx|moe\.gov\.cn|职业技术学院|证书编号|\d{11}/i);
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
    assert.deepEqual(entries, ["assets", "local", "components", "rss", "tokens", "network", "repair", "solve-ai-ctf"]);
    assert.match(html, /CTF 解题工作台/);
    assert.match(html, /href="\.\/activity\/"[^>]*>活动总览</);
    assert.match(html, /href="\.\/maintenance\/"[^>]*>\s*<svg[^]*?<span data-en="Maintenance desk">项目维护台</);
    assert.match(html, /rel="canonical" href="https:\/\/projects\.lcean\.com\/"/);
    for (const match of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) {
        const url = new URL(match[1], new URL("projects/", root));
        url.search = url.hash = "";
        await access(url);
    }
    const repos = [...html.matchAll(/href="https:\/\/github\.com\/LceAn\/([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(repos, ["LocalNavigationPage", "BOT_list", "RSS-Reader", "TokenTracker", "netpanel", "FixStoreApps", "solve-ai-ctf"]);
    assert.match(html, /id="solve-ai-ctf"[^]*?href="https:\/\/github\.com\/LceAn\/solve-ai-ctf" data-en="View repository">查看仓库<\/a>[^]*?<\/article>/);
    assert.equal([...html.matchAll(/class="availability"/g)].length, 1);
    assert.equal([...html.matchAll(/class="project-icon"/g)].length, entries.length);
    assert.match(html, /href="\.\/studio\.css\?[^"]+"/);
    assert.doesNotMatch(html, /class="(?:hero-art|diagram\b)|url\(#|<linearGradient/);
    const card = config.weblists.find(item => item.url === "https://projects.lcean.com/");
    assert.equal(card.passLanguage, true);
    assert.equal(translate(card.title, "en"), "Project Gallery");
});

test("contribution parsing uses GitHub's exact counts, not approximate intensity", () => {
    const sample = [
        '<td data-date="2026-11-28" id="b" data-level="4"></td><tool-tip for="b">1,234 contributions on November 28th.</tool-tip>',
        '<td data-date="2026-11-27" id="a" data-level="0"></td><tool-tip for="a">No contributions on November 27th.</tool-tip>'
    ].join("");
    assert.deepEqual(parseContributions(sample), [["2026-11-27", 0, 0], ["2026-11-28", 1234, 4]]);
    assert.throws(() => parseContributions(sample.replace("data-level=\"4\"", "data-level=\"5\"")), /validate/);
    assert.throws(() => parseContributions(sample.replace("2026-11-27", "2026-11-25")), /discontinuous/);
});

test("live contribution endpoint fetches public GitHub, caches briefly, and labels stale data", async () => {
    const start = Date.parse(new Date().toISOString().slice(0, 10)) - 364 * 86_400_000;
    const html = Array.from({ length: 365 }, (_, index) => {
        const date = new Date(start + index * 86_400_000).toISOString().slice(0, 10);
        return `<td data-date="${date}" id="day-${index}" data-level="1"></td><tool-tip for="day-${index}">1 contribution on ${date}.</tool-tip>`;
    }).join("");
    const request = new Request("https://projects.lcean.com/api/contributions?irrelevant=1");
    const sideEffects = [];
    const context = { waitUntil: task => sideEffects.push(task) };
    const store = new Map();
    const cache = {
        async match(key) { return store.get(key.url)?.clone(); },
        async put(key, response) { store.set(key.url, response); }
    };
    let hits = 0;
    const fetcher = async (url, options) => {
        hits++;
        assert.equal(url, "https://github.com/users/LceAn/contributions");
        assert.ok(!options.headers.Authorization && !options.headers.Cookie);
        return new Response(html);
    };
    const live = await serveContributions(request, context, { cache, fetcher });
    assert.equal(live.status, 200);
    assert.equal(live.headers.get("X-Calendar-Status"), "live");
    assert.equal(live.headers.get("Cache-Control"), "no-store");
    const payload = await live.json();
    assert.equal(payload.days.length, 365);
    await Promise.all(sideEffects);
    const cacheKey = "https://projects.lcean.com/api/contributions";
    const entry = store.get(cacheKey);
    assert.ok(entry);
    const next = await serveContributions(new Request(cacheKey), context, { cache, fetcher });
    assert.equal((await next.json()).updatedAt, payload.updatedAt);
    assert.equal(hits, 1);
    const oldHeaders = new Headers(entry.headers);
    oldHeaders.set("Last-Modified", new Date(Date.now() - 60_000).toUTCString());
    store.set(cacheKey, new Response(entry.body, { headers: oldHeaders }));
    const unavailable = async () => new Response(null, { status: 503 });
    const stale = await serveContributions(request, context, { cache, fetcher: unavailable });
    assert.equal(stale.headers.get("X-Calendar-Status"), "stale");
    assert.equal((await stale.json()).updatedAt, payload.updatedAt);
    const cold = await serveContributions(request, context, { fetcher: unavailable });
    assert.equal(cold.status, 503);
    const method = await serveContributions(new Request(cacheKey, { method: "POST" }), context, { cache, fetcher });
    assert.equal(method.status, 405);
    assert.deepEqual(JSON.parse(await read("projects/_routes.json")).include, ["/api/contributions", "/maintenance", "/maintenance/*"]);
});

test("review dates distinguish recent pushes, completed reviews, deferred plans and excluded repos", () => {
    const today = "2026-12-07";
    const base = { pushedAt: "2026-10-08T18:00:00Z", openWork: 1, name: "sample" };
    assert.deepEqual([classify(base, {}, today).status, classify(base, {}, today).due], ["soon", "2026-12-08"]);
    assert.equal(classify(base, { period: 30 }, today).status, "due");
    const reviewed = classify({ ...base, pushedAt: "2026-12-07T08:00:00Z" }, { reviewed: "2026-11-01", period: 30 }, today);
    assert.equal(reviewed.due, "2026-12-01");
    assert.equal(reviewed.reason, "reviewed");
    assert.equal(classify(base, { snooze: "2026-12-21" }, today).reason, "deferred");
    assert.equal(classify(base, { mode: "paused" }, today).status, "inactive");
    assert.equal(classify({ ...base, archived: true }, { mode: "track" }, today).reason, "archived");
    assert.equal(classify({ ...base, fork: true }, {}, today).reason, "fork");
    assert.equal(classify({ ...base, fork: true }, { mode: "track" }, today).status, "soon");
    assert.equal(classify({ ...base, pushedAt: null }, {}, today).reason, "unknown");
    assert.equal(orderRows([{ repo: base, ...reviewed }, { repo: base, ...classify(base, {}, today) }])[0].status, "due");
    assert.deepEqual(Object.keys(normalizePlans(JSON.parse('{"__proto__":{},"123":{"period":3}}'))), ["123"]);
});

test("maintenance list fetches only public owned metadata and private rows are opt-in", async () => {
    const common = { id: 1, name: "public-demo", private: false, visibility: "public", owner: { login: "LceAn" }, open_issues_count: 2 };
    const hidden = { ...common, id: 2, name: "private-demo", private: true, visibility: "private", omitted: "unused field" };
    const { repositories } = await fetchPublicRepositories(async (url, options) => {
        assert.match(url, /^https:\/\/api\.github\.com\/users\/LceAn\/repos\?/);
        assert.ok(!options.headers.Authorization);
        return Response.json([common, hidden, { ...common, id: 3, owner: { login: "other" } }]);
    });
    assert.deepEqual(repositories.map(x => x.name), ["public-demo"]);
    assert.equal(repositories[0].openWork, 2);
    assert.equal(privateRepository(common), null);
    assert.equal(privateRepository(hidden).name, "private-demo");
    assert.equal(privateRepository(hidden).omitted, undefined);
    assert.equal(privateRepository({ ...hidden, owner: { login: "other" } }), null);
    const saved = JSON.parse(await read("projects/maintenance/snapshot.json"));
    assert.ok(saved.repositories.length > 0 && saved.repositories.every(x => x.private === false));
});

test("maintenance JWT verifies signatures and denies anonymous and preview routes", async () => {
    const config = { issuer: "https://example.cloudflareaccess.com", audience: "maintenance-test" };
    const pair = await crypto.subtle.generateKey({
        name: "RSASSA-PKCS1-v1_5", hash: "SHA-256", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1])
    }, true, ["sign", "verify"]);
    const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
    const pack = data => Buffer.from(JSON.stringify(data)).toString("base64url");
    const now = Math.floor(Date.now() / 1000);
    const raw = `${pack({ alg: "RS256", kid: "test-key" })}.${pack({
        iss: config.issuer, aud: [config.audience], type: "app", sub: "account", exp: now + 60
    })}`;
    const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, Buffer.from(raw));
    const assertion = raw + "." + Buffer.from(signature).toString("base64url");
    const lookup = id => id === "test-key" ? jwk : null;
    assert.equal(await verifyMaintenanceJWT(assertion, config, lookup, now), true);
    assert.equal(await verifyMaintenanceJWT(assertion + "a", config, lookup, now), false);
    assert.equal(await verifyMaintenanceJWT(assertion, config, lookup, now + 61), false);
    assert.equal(await verifyMaintenanceJWT(assertion, { ...config, audience: "somewhere-else" }, lookup, now), false);
    for (const url of ["https://projects.lcean.com/maintenance/api/repositories", "https://lcean-projects.pages.dev/maintenance/"]) {
        const response = await worker.fetch(new Request(url), {}, {});
        assert.equal(response.status, 403);
        assert.equal(response.headers.get("Cache-Control"), "private, no-store");
    }
});

test("the activity view has a valid year of public contributions and minimal repository metadata", async () => {
    const html = await read("projects/activity/index.html");
    const data = JSON.parse(await read("projects/activity/github.json"));
    assert.match(html, /rel="canonical" href="https:\/\/projects\.lcean\.com\/activity\/"/);
    for (const [, path] of html.matchAll(/(?:src|href)="((?:\.\.\/|\.\/)[^"]+)"/g)) {
        await access(new URL(path.split("?")[0], new URL("projects/activity/", root)));
    }
    assert.equal(data.owner, "LceAn");
    assert.ok(Number.isFinite(Date.parse(data.generated)));
    assert.ok(data.days.length >= 360 && data.days.length <= 372);
    for (const [index, [date, count, shade]] of data.days.entries()) {
        assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
        assert.ok(Number.isInteger(count) && count >= 0);
        assert.equal(count === 0, shade === 0);
        assert.ok(Number.isInteger(shade) && shade >= 0 && shade <= 4);
        if (index > 0) assert.equal(Date.parse(date) - Date.parse(data.days[index - 1][0]), 86_400_000);
    }
    const names = data.repositories.map(repo => repo.name.toLowerCase());
    assert.equal(new Set(names).size, names.length);
    assert.ok(["bot_list", "netpanel", "fixstoreapps", "solve-ai-ctf"].every(name => names.includes(name)));
    assert.ok(!names.includes("personal-erp-ios"));
    for (const repo of data.repositories) {
        assert.deepEqual(Object.keys(repo).sort(), ["archived", "fork", "language", "name", "pushed"]);
    }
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
    assert.doesNotMatch(html, /mailto:|uin=|images\/(qq|vx|zfb)\.png/i);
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
