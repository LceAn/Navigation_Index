import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { productStatus } from "../projects/maintenance/model.mjs";
import { catalogue } from "../projects/activity/products.js";
import { products } from "../scripts/products/catalogue.mjs";
import { screens,screenFiles } from "../scripts/products/screens.mjs";

const root = new URL("../projects/",import.meta.url);
const build = fileURLToPath(new URL("../scripts/build-products.mjs",import.meta.url));
const read = (file,base = root) => readFile(new URL(file,base), "utf8");
const pages = ["index.html",...products.map(p=>`products/${p.slug}/index.html`)];
const live = "https://projects.lcean.com/";

test("generated content matches source data, including the repository index", () => {
    execFileSync(process.execPath,[build,"--check"]);
});

test("each page has a shareable canonical, translated title, local resources and valid targets", async () => {
    const sitemap = await read("sitemap.xml");
    const canonical = new Set();
    for (const file of [...pages,"activity/index.html"]) {
        const url = new URL(file,root);
        const html = await read(file);
        const link = live + file.replace("index.html","");
        assert.ok(html.includes(`rel="canonical" href="${link}"`),file);
        assert.ok(sitemap.includes(`<loc>${link}</loc>`),file);
        canonical.add(link);
        assert.match(html,/<title data-en="[^"]+">[^<]+<\/title>/);
        assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,file);
        const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
        assert.equal(new Set(ids).size,ids.length,file);
        for (const [,id] of html.matchAll(/(?:aria-controls|aria-labelledby)="([^"]+)"/g)) {
            assert.ok(ids.includes(id),`${file}: ${id}`);
        }
        for (const [,attr,target] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
            const ref = new URL(target,url);
            if (attr === "src") assert.equal(ref.protocol,"file:");
            if (ref.protocol === "https:") continue;
            assert.ok(ref.href.startsWith(root.href),target);
            const id = ref.hash.slice(1);
            ref.hash = ref.search = "";
            if (ref.pathname.endsWith("/")) ref.pathname += "index.html";
            assert.ok((await stat(ref)).size>0,ref.pathname);
            if (id) assert.ok((await readFile(ref,"utf8")).includes(`id="${id}"`),target);
        }
    }
    assert.equal(canonical.size,pages.length+1);
    assert.equal((sitemap.match(/<loc>/g)||[]).length,canonical.size);
});

test("product pages link to the correct public project and credit community work",async()=>{
    const repos = new Map(JSON.parse(await read("activity/github.json")).repositories.map(r=>[r.name,r]));
    assert.equal(products.length,repos.size);
    for (const p of products) {
        const html = await read(`products/${p.slug}/index.html`);
        const account = `https://github.com/LceAn/${p.repo}`;
        assert.ok(html.includes(`href="${account}"`));
        assert.equal(html.includes(`href="${account}/releases/latest"`),!!p.download);
        assert.equal(!!p.parent,repos.get(p.repo).fork);
        if (p.parent) assert.ok(html.includes(`href="https://github.com/${p.parent}"`));
        assert.ok(html.includes('data-product="'+p.slug+'"'));
        assert.ok(html.includes('id="tour"'));
        if (["fan","tokens","chip"].includes(p.art)) {
            assert.match(html,/data-en="Sample data">示例数据</);
            assert.equal((html.match(/aria-controls="frame-\d"/g)||[]).length,3);
            assert.equal((html.match(/<div class="frame" id="frame-\d">/g)||[]).length,1);
        }
        assert.equal((html.match(/<article class="project /g)||[]).length,3);
        for (const [,text] of html.matchAll(/data-en="([^"]*)"/g)) assert.doesNotMatch(text,/\p{Script=Han}/u,p.slug);
        for (const text of [p.intro,p.title,p.start,p.kind,p.topic,...p.steps.flatMap(step=>step.slice(0,2))]) {
            if (/\p{Script=Han}/u.test(text)) assert.match(text,/\|[^\p{Script=Han}]+$/u,p.slug);
        }
    }
});

test("public pages contain no owner API, personal links, credential fields or remote embeds",async()=>{
    for (const file of [...pages,"showroom.js","stories.js","activity/products.js","sitemap.xml"]) {
        const source = await read(file);
        assert.doesNotMatch(source,/maintenance\/(?:api|snapshot)|personal-erp-ios|(?:mailto|tel):|type="password"|Authorization:|<iframe|<form|<script[^>]+src="https?:/i,file);
        assert.doesNotMatch(source,/\b(?:\d{1,3}\.){3}\d{1,3}\b|\b\d{11}\b|[\w.+-]+@[\w.-]+\.\w+/i,file);
    }
    const code = await read("showroom.js") + await read("stories.js");
    assert.doesNotMatch(code,/\b(?:fetch|eval|XMLHttpRequest)\b|\.innerHTML/);
    const css = await read("studio.css") + await read("stories.css");
    assert.match(css,/prefers-reduced-motion:\s*reduce/);
    assert.doesNotMatch(css,/@import|url\(/);
});

test("every product has a designed opening and an appropriate tour, not a generic icon stage",async()=>{
    const openings = new Set();
    for (const p of products) {
        const html = await read(`products/${p.slug}/index.html`);
        const variant = html.match(/class="opening ([\w-]+)"/)?.[1];
        assert.ok(variant && !openings.has(variant),p.slug);
        openings.add(variant);
        assert.doesNotMatch(html,/class="object-stage"|undefined|\[object Object\]/,p.slug);
        assert.ok(html.includes('class="viewer"') === !!screens[p.slug],p.slug);
        if (html.includes('class="work-sample')) assert.match(html,/sample data/i,p.slug);
        if (p.slug === "personal-erp") assert.match(html,/class="daybook"/);
        if (p.slug === "rss-reader") assert.match(html,/class="paper-feed"/);
        if (p.slug === "solve-ai-ctf") assert.match(html,/class="match-log"/);
    }
});

test("all reviewed captures are used locally with bilingual captions and true dimensions",async()=>{
    const unique = new Set(screenFiles);
    assert.equal(screenFiles.length,unique.size);
    const source = await read("../scripts/products/SCREENS.md");
    for (const [slug,shots] of Object.entries(screens)) {
        const page = await read(`products/${slug}/index.html`);
        for (const shot of Object.values(shots)) {
            assert.match(shot.caption,/.+\|[^\p{Script=Han}]+$/u);
            for (const file of [shot.src,shot.dark,shot.en,shot.enDark].filter(Boolean)) {
                assert.ok(page.includes("../../screens/"+file),file);
                assert.ok(source.includes("["+file+"](https://github.com/LceAn/"),file);
                const data = await readFile(new URL("screens/"+file,root));
                assert.ok(data.length<800_000,file);
                if (file.endsWith(".png")) {
                    assert.equal(data.toString("ascii",1,4),"PNG");
                    assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],[shot.width,shot.height],file);
                } else {
                    assert.equal(data.toString("ascii",8,12),"WEBP");
                    const bits = data.readUInt32LE(21);
                    if(data.toString("ascii",12,16)==="VP8L") {
                        assert.deepEqual([1+(bits&16383),1+((bits>>>14)&16383)],[shot.width,shot.height],file);
                    }
                }
            }
        }
    }
});

test("glass renders and small selector icons are local, compact WebP images",async()=>{
    for (const p of products.filter(p=>p.art)) {
        for (const size of ["","-small"]) {
            const bytes = await readFile(new URL(`art/${p.art}${size}.webp`,root));
            assert.equal(bytes.subarray(0,4).toString(),"RIFF");
            assert.equal(bytes.subarray(8,12).toString(),"WEBP");
            assert.ok(bytes.length < (size ? 28_000 : 520_000),p.name);
        }
    }
});

test("owner review links only known public repositories; new ones need manual publication",async()=>{
    const found = {name:"FanSpeed",private:false};
    const absent = { ...found,name:"new-repository" };
    assert.equal(productStatus(found,catalogue).product.slug,"fanspeed");
    assert.equal(productStatus(absent,catalogue).missing,true);
    for (const repo of [
        {...found,private:true},{...absent,private:true},{...found,disabled:true},
        {...absent,disabled:true},{...absent,archived:true},{name:"FanSpeed"},{name:"LceAn",private:false}
    ]) {
        assert.deepEqual(productStatus(repo,catalogue),{product:null,missing:false});
    }
    const desk = await read("maintenance/index.html");
    assert.match(desk,/data-filter="missing"/);
    const snapshot = JSON.parse(await read("maintenance/snapshot.json"));
    assert.ok(snapshot.repositories.every(row=>row.private===false));
    assert.ok(snapshot.repositories.filter(row=>row.disabled).every(row=>!productStatus(row,catalogue).product));
});
