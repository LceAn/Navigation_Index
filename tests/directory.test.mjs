import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fragmentFor, readDestination, directoryIndex, searchTerms, matchesTerms } from "../src/js/directory.js";

test("filtered links round-trip in a fragment, including punctuation and non-Latin text", () => {
    const entry = { view: "directory", category: "dev", query: "开发 + AI & #/? = 100%" };
    const hash = fragmentFor(entry);
    assert.ok(hash.startsWith("#directory?category=dev&q="));
    assert.deepEqual(readDestination(hash), entry);
    assert.equal(fragmentFor({ ...entry, category: "all", query: "" }), "#directory");
    const url = new URL("https://example.org/garden/?lang=en");
    url.hash = hash;
    assert.equal(url.search, "?lang=en");
    assert.deepEqual(readDestination(url.hash), entry);
});

test("fixed fragment vocabulary never treats paths or object properties as a page", () => {
    for (const hash of ["#../about", "#constructor", "#__proto__", "#%2e%2e", "#about/other", ""]) {
        assert.equal(readDestination(hash).view, "home");
    }
    const invalid = readDestination("#directory?category=missing&q=%E0%A4%A");
    assert.equal(invalid.category, "all");
    assert.ok(invalid.query.includes("\uFFFD"));
    assert.equal(readDestination("#directory?q=" + "X".repeat(4096)).query.length, 160);
    assert.equal(readDestination("#directory?q=a%00%0Ab").query, "a b");
});

test("content pages retain the current filters when shared without changing the site query", () => {
    for (const view of ["home", "about", "timeline", "more"]) {
        const entry = { view, category: "life", query: "旅行" };
        assert.deepEqual(readDestination(fragmentFor(entry)), entry);
        assert.equal(fragmentFor({ view, category: "all", query: "" }), "#" + view);
    }
});

test("multi-term search spans translations, titles, domains and optional keywords", () => {
    const index = directoryIndex([
        "影像日记", "Trips and portraits", "https://photos.example.net", "coast-line", "海岸"
    ]);
    for (const query of ["ｐｈｏｔｏｓ　海岸", "EXAMPLE 影像", "trips 海岸 portraits", "coastline", "  "]) {
        assert.ok(matchesTerms(index, searchTerms(query)), query);
    }
    assert.ok(!matchesTerms(index, searchTerms("example music")));
    assert.ok(!matchesTerms(index, searchTerms("记trips")));
    assert.ok(!matchesTerms(index, searchTerms(".*")));
    assert.ok(!matchesTerms(index, searchTerms("()[]")));
});

test("the homepage uses the same input limit and fragment controller", async () => {
    const read = name => readFile(new URL("../" + name, import.meta.url), "utf8");
    const html = await read("index.html");
    assert.match(html, /id="site-search"[^>]+maxlength="160"/);
    assert.match(html, /id="site-search"[^>]+aria-controls="cards-grid"/);
    const js = await read("src/js/redesign.js");
    assert.match(js, /addEventListener\("popstate"/);
    assert.match(js, /addEventListener\("hashchange"/);
    assert.match(js, /event\.isComposing/);
});

test("filtered results have a reset and the GitHub shortcut works without remote fonts", async () => {
    const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
    assert.match(html, /<button [^>]*id="reset-filters"/);
    assert.match(html, /class="icon-link"[^>]*>\s*<svg /);
    assert.doesNotMatch(html, /iconfont\.css/);
});
