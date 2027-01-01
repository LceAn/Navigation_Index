import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { products } from "../scripts/products/catalogue.mjs";
import { publicIndex } from "../scripts/products/public-index.mjs";
import { productPage } from "../scripts/products/render.mjs";

const read = file => readFile(new URL("../projects/" + file, import.meta.url), "utf8");
const snapshot = JSON.parse(await read("activity/github.json"));
const releases = products.filter(p => p.guide);

test("static product index has one public entry per reviewed product", async () => {
    const result = publicIndex(products, snapshot);
    assert.deepEqual(result, JSON.parse(await read("catalog.json")));
    assert.equal(result.version, 1);
    assert.equal(result.owner, "LceAn");
    assert.equal(result.items.length, products.length);
    assert.deepEqual(result.items.map(r => r.name), products.map(p => p.repo));
    assert.ok(result.items.every(p => p.description.zh && p.description.en));
    assert.equal(result.items.filter(p => p.upstream).length, products.filter(p => p.parent).length);
    assert.match(await read("index.html"), /rel="alternate" type="application\/json" href="\.\/catalog.json"/);
});

test("versioned guides link to an explicit release and a guide on that tag", () => {
    assert.ok(releases.some(p => p.repo === "CodeSnippet"));
    assert.ok(releases.some(p => p.repo === "md-link-check"));
    for (const p of releases) {
        const source = "https://github.com/LceAn/" + p.repo;
        const page = productPage(p);
        assert.ok(page.includes(source + "/releases/tag/" + p.guide.tag));
        assert.ok(page.includes(source + "/tree/" + p.guide.tag + "#readme"));
        const row = publicIndex(products, snapshot).items.find(r => r.name === p.repo);
        assert.deepEqual(row.guide, p.guide);
        assert.equal(row.description.zh + "|" + row.description.en, p.intro);
    }
});

test("do not forward unexpected snapshot or author fields", () => {
    const noisy = structuredClone(products);
    noisy[0].notes = "SENTINEL";
    const altered = structuredClone(snapshot);
    altered.repositories[0].notes = "SENTINEL";
    assert.doesNotMatch(JSON.stringify(publicIndex(noisy, altered)), /SENTINEL/);
});

test("reject duplicate or inactive entries before emitting files", () => {
    for (const change of [{private:true}, {archived:true}, {disabled:true}, {visibility:"private"}]) {
        const input = structuredClone(snapshot);
        Object.assign(input.repositories[0], change);
        assert.throws(() => publicIndex(products, input));
    }
    for (const key of ["repositories", "products"]) {
        const s = structuredClone(snapshot);
        const p = structuredClone(products);
        const items = key === "products" ? p : s.repositories;
        items[1] = items[0];
        assert.throws(() => publicIndex(p, s));
    }
});

test("reject malformed tag, revision and additional guide fields", () => {
    for (const change of [{tag:"../fake"},{revision:"xyz"},{internal:"secret"}]) {
        const list = structuredClone(products);
        Object.assign(list.find(p => p.guide).guide, change);
        assert.throws(() => publicIndex(list, snapshot));
    }
});
