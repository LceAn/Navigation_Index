import { products, categories } from "./catalogue.mjs";
import { icon } from "./icons.mjs";

const origin = "https://projects.lcean.com/";
const rev = "20270101";
const github = "https://github.com/";
const repo = p => github + "LceAn/" + p.repo;
const feature = products.filter(p => p.featured);
const esc = text => String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const zh = text => text.split("|")[0];
const en = text => text.split("|")[1] ?? text;
function label(text, tag = "span", attributes = "") {
    return `<${tag}${attributes ? " " + attributes : ""}${text.includes("|") ? ` data-en="${esc(en(text))}"` : ""}>${esc(zh(text))}</${tag}>`;
}
function appIcon(p, root) {
    if (p.art) return `<img class="app-icon sculpture" src="${root}art/${p.art}-small.webp" width="68" height="68" alt="">`;
    return `<span class="app-icon enamel ${p.color}">${icon(p.icon)}</span>`;
}
export function header(root, activity = false, current = false) {
    return `<header class="shell masthead">
        <a class="brand" href="${root}" data-local-page><img src="${root}mark.svg" width="34" height="34" alt="">LceAn<span>.</span></a>
        <nav class="masthead-nav" aria-label="Products / 产品">
            <a href="${root}#catalogue" data-local-page${!current && !activity ? ' aria-current="page"' : ""} data-en="Products">全部产品</a>
            <a href="${root}activity/" data-local-page${activity ? ' aria-current="page"' : ""} data-en="Activity">GitHub 动态</a>
            <a href="${root}maintenance/" data-local-page>${icon("lock")}<span data-en="Maintenance">维护台</span></a>
        </nav>
        <div class="masthead-actions">
            <div class="language" hidden>
                <button type="button" data-lang="zh" lang="zh-CN" aria-label="简体中文" aria-pressed="true">中</button>
                <button type="button" data-lang="en" lang="en" aria-label="English" aria-pressed="false">EN</button>
            </div>
            <button class="theme-toggle" type="button" aria-label="切换到夜间模式" hidden>${icon("sun", "theme-sun")}${icon("moon", "theme-moon")}</button>
        </div>
    </header>`;
}

function footer(root) {
    return `<footer class="shell footer">
        <a href="https://www.lcean.com/" data-home>LceAn<span class="brand-dot">.</span></a>
        <a href="${root}activity/" data-local-page data-en="Activity">GitHub 动态</a>
        <a href="https://github.com/LceAn">GitHub</a>
        <a href="${root}maintenance/" data-local-page data-en="Sign in to maintenance">登录维护台</a>
    </footer>`;
}

// Location-independent URLs keep the compiled directory portable.
function documentFor(p, main) {
    const root = p ? "../../" : "./";
    const path = p ? `products/${p.slug}/` : "";
    const name = p ? p.name + " · " : "";
    const title = p ? `${name}${zh(p.kind)} · LceAn` : "LceAn · 产品展厅";
    const nameEn = p ? `${name}${en(p.kind)} · LceAn` : "LceAn · Products";
    const desc = p ? zh(p.intro) : "发现 LceAn 的桌面应用、自托管服务与开发工具。浏览功能、交互示例、下载和开源仓库。";
    const art = p ? p.art : feature[0].art;
    return `<!doctype html>
<html lang="zh-CN">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title data-en="${esc(nameEn)}">${esc(title)}</title>
    <meta name="description" content="${esc(desc)}">
    <meta name="theme-color" data-light="#f9fbff" data-dark="#0e1119" content="#f9fbff">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(desc)}">
    <meta property="og:url" content="${origin}${path}">
    ${art ? `<meta property="og:image" content="${origin}art/${art}.webp">` : ""}
    <link rel="canonical" href="${origin}${path}">${p ? "" : `\n    <link rel="alternate" type="application/json" href="./catalog.json">`}
    <link rel="icon" type="image/svg+xml" href="${root}mark.svg">
    <script src="${root}theme.js?v=${rev}"></script>
    <link rel="stylesheet" href="${root}studio.css?v=${rev}">
    <script defer src="${root}language.js?v=${rev}"></script>
    <script defer src="${root}showroom.js?v=${rev}"></script>
</head>
<body class="${p ? "detail " + p.color : "gallery blue"}">
    <a class="skip" href="#${p ? "tour" : "catalogue"}" data-en="${p ? "Skip to overview" : "Skip to products"}">${p ? "跳到功能介绍" : "跳到全部产品"}</a>
    ${header(root, false, !!p)}
    <main>${main}</main>
    ${footer(root)}
</body>
</html>
`;
}

const demoLabel = () => label("示例数据|Sample data", "small");
function sculpture(p, root, active) {
    const [caption, value, unit, points] = {
        fan: ["CPU 风扇|CPU fan","1,240","RPM","0,35 14,31 25,33 43,18 56,28 71,22 82,26 98,10 113,17 130,6"],
        tokens: ["本周用量|Weekly usage","1.86","M","0,37 18,31 27,24 42,29 60,14 72,19 94,6 108,9 130,2"],
        rss: ["关键词命中|Matches","2","篇|articles","0,38 16,25 24,28 48,18 59,26 73,10 85,16 100,14 118,5 130,8"],
        wallet: ["净资产|Net worth","68,000","CNY"],
        compass: ["本地服务|Services","12","在线|online"],
        rocket: ["快速启动|Launcher","Ctrl + Alt + G",""],
        chip: ["待补电容|To buy","8","× 100 nF"],
        flag: ["赛后记录|Contest journal","3","篇笔记|notes"]
    }[p.art];
    return `<div class="sculpture-view art-${p.art}">
        <img class="object" width="1254" height="1254" ${active ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} alt="" src="${root}art/${p.art}.webp">
        <div class="glance glass">
            <div>${icon(p.icon)}${label(caption)}${p.art === "rocket" ? "" : demoLabel()}</div>
            <div><strong>${value}</strong>${label(unit)}${points && (p.art !== "rss" || root === "./") ? `<svg viewBox="0 0 130 45" aria-hidden="true"><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ""}</div>
        </div>
    </div>`;
}

function primary(p) {
    if (p.guide) return `<a class="pill" href="${repo(p)}/tree/${p.guide.tag}#readme" data-en="Read the guide">使用指南</a>`;
    if (p.download) return `<a class="pill" href="${repo(p)}/releases/latest" data-en="Get the latest release">查看下载</a>`;
    if (p.site) return `<a class="pill" href="${p.site}" ${p.slug === "navigation-index" ? "data-home" : ""} data-en="Open website">访问网站</a>`;
    if (p.category === "community") return `<a class="pill" href="${github + p.parent}" data-en="Upstream project">上游项目</a>`;
    return `<a class="pill" href="${repo(p)}#readme" data-en="Read the guide">使用指南</a>`;
}
function pitch(p, standalone) {
    const coverage = p.parent ? label(p.category === "community" ? "社区项目|Community fork" : "社区版|Community edition", "span", 'class="edition"') : "";
    return `<div class="pitch">
        <div class="platform">${icon(p.platform === "Windows" ? "windows" : p.icon)}${label(p.platform)}<i></i>${label(p.kind)}${coverage}</div>
        <${standalone ? "h1" : "h2"}${p.name.split(" ").some(word=>word.length > 12) ? ' class="long"' : ""}>${esc(p.name)}</${standalone ? "h1" : "h2"}>
        ${label(p.title, "p", 'class="promise"')}
        ${label(p.intro, "p", 'class="summary"')}
        <div class="ctas">${standalone ? primary(p) + `<a href="${repo(p)}" data-en="${p.category === "community" ? "View fork" : "Source code"}">${p.category === "community" ? "查看分支" : "GitHub 源码"}</a>` :
            `<a class="pill" data-local-page href="./products/${p.slug}/" data-en="Explore ${esc(p.name)}">了解 ${esc(p.name)}</a>` +
            (p.download ? `<a href="${repo(p)}/releases/latest" data-en="Get the app">查看下载</a>` :
                `<a href="${repo(p)}" data-en="Source code">GitHub 源码</a>`)}</div>
    </div>`;
}

function entry(p, root, heading="h3") {
    const terms = root === "./" ? [p.kind, p.intro, p.title, p.start, p.platform, p.guide?.tag] : [p.kind, p.intro];
    return `<article class="project ${p.color}" id="${p.anchor || p.slug}" data-kind="${p.category}" data-repo="${p.repo}" data-search="${esc(terms.filter(Boolean).join(" "))}">
        <a class="product-link" href="${root}products/${p.slug}/" data-local-page>
            ${appIcon(p, root)}
            <div>
                <${heading}>${esc(p.name)}</${heading}>
                ${label(p.kind, "p")}
                <small>${p.parent && p.category === "community" ? esc(p.parent.split("/")[0])+" · Fork" : esc(p.platform) + (p.parent ? ' · '+ label("社区版|Community edition") : '')}</small>
            </div>
        </a>
    </article>`;
}
export function gallery() {
    const tabs = {all: "全部|All", ...categories};
    const group = community => products.filter(p => (p.category === "community") === community).map(p => entry(p,"./")).join("\n");
    return documentFor(null, `
    <section class="showcase" aria-labelledby="featured">
        <h1 class="sr" id="featured" data-en="Featured products">精选产品</h1>
        <div class="shell stage" aria-live="polite">
            ${feature.map((p,i) => `<section class="feature ${p.color}" id="preview-${p.art}"${i ? " hidden" : ""}>
                ${pitch(p,false)}${sculpture(p,"./",i === 0)}
            </section>`).join("\n")}
        </div>
        <div class="dock glass" role="group" aria-label="Featured products / 精选产品" hidden>
            ${feature.map((p,i) => `<button type="button" aria-pressed="${i === 0}" aria-controls="preview-${p.art}" data-color="${p.color}">${appIcon(p, "./")}<span>${esc(p.name)}</span></button>`).join("\n")}
        </div>
    </section>
    <section class="shell catalogue" id="catalogue" tabindex="-1" aria-labelledby="catalogue-title">
        <div class="catalogue-top">
            <h2 id="catalogue-title" data-en="All products">全部产品</h2>
            <label class="find" hidden>${icon("search")}<span data-en="Find a product" class="sr">查找产品</span>
                <input type="search" maxlength="120" autocomplete="off" spellcheck="false" placeholder="搜索产品或功能" aria-keyshortcuts="/">
                <kbd>/</kbd>
            </label>
        </div>
        <div class="picker" hidden>
            <div class="filters" role="group" aria-label="Category / 分类">
                ${Object.entries(tabs).map(([id,name])=>label(name,"button",`type="button" data-filter="${id}" aria-pressed="${id==="all"}"`)).join("\n")}
            </div>
            <span role="status" class="count"></span>
        </div>
        <div class="product-grid">${group(false)}</div>
        <section class="community" aria-labelledby="upstream">
            <h2 id="upstream" data-en="Community projects">社区项目</h2>
            <p data-en="These are forks. Find the original authors, documentation and releases on each project page.">这些项目来自社区，详情页列出了原作者和上游仓库。</p>
            <div class="product-grid">${group(true)}</div>
        </section>
        <div class="empty" hidden>
            <p data-en="No matching products.">没有匹配的产品。</p>
            <button type="button" data-en="Clear search and filters">清除搜索和筛选</button>
        </div>
    </section>`);
}


function fanCurve(step) {
    const x = step[2].split("|").map(Number);
    const y = step[3].split("|").map(Number);
    const points = x.map((n,i)=>`${22 + (n-32)*5},${156-y[i]*1.32}`);
    return `<div class="curve" data-temp="${step[2]}" data-duty="${step[3]}"><svg viewBox="0 0 334 198" aria-hidden="true">
        ${[24,57,90,123,156].map(n=>`<path d="M22 ${n}H312" class="gridline"/>`).join("")}
        <polygon points="22,156 ${points.join(" ")} 312,156" fill="currentColor" opacity=".1"/>
        <polyline points="${points.join(" ")}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
        ${points.map((pair,i)=>`<circle cx="${pair.split(",")[0]}" cy="${pair.split(",")[1]}" r="5" stroke="currentColor" stroke-width="3"/><text text-anchor="middle" x="${pair.split(",")[0]}" y="181">${x[i]}°</text>`).join("")}
        <circle class="pointer" r="8" cx="152" cy="${156-y[2]*1.32}"/>
        </svg>
        <div class="readout"><span>58 °C</span><strong>${y[2]}%</strong>${label("占空比|duty cycle")}</div></div>`;
}

function bars(step, idx) {
    const days = ["一|M","二|T","三|W","四|T","五|F","六|S","日|S"];
    const values = [
        ["130k","200k","140k","330k","245k","435k","380k"],
        ["$0.65","$1.93","$1.05","$1.74","$1.49","$2.53","$3.01"],
        ["54%","31%","15%"]
    ][idx];
    return `<div class="meter"><strong>${label(step[2])}</strong>
        <div class="bars">${step[3].split("|").map((value,i)=>`<div><small>${values[i]}</small><i style="height:${value}%"></i>${idx === 2 ? ["A","B","C"][i] : label(days[i])}</div>`).join("")}</div></div>`;
}

function control(p) {
    if (p.art === "fan") return `<label class="range" hidden>${label("模拟温度|Simulate temperature")}<input type="range" min="32" max="90" value="58" id="heat"></label>`;
    if (p.art === "chip") return `<label class="range" hidden>${label("制作数量|Boards")}<input type="range" min="1" max="5" value="1" id="quantity"><output for="quantity">1</output></label>`;
    return "";
}

function view(p, step, idx) {
    if (p.art === "fan") return fanCurve(step);
    if (p.art === "tokens") return bars(step,idx);
    const [,,...pairs] = step;
    const row = (n, symbol="")=>`<div><dt>${symbol}${label(pairs[n])}</dt>${label(pairs[n+1],"dd")}</div>`;
    if (p.art === "compass") {
        const symbols = [["folder","grid","rss"],["spark","code","box"],["network","box","pulse"]][idx];
        return `<dl class="tile-view">${[0,2,4].map(n=>row(n,icon(symbols[n/2]))).join("")}</dl>`;
    }
    if (p.art === "rss") {
        const options = ["字体|Type","设计|Design","中文|Chinese"];
        const selector = idx === 1 ? `<label class="keyword" hidden>${label("关键词|Keyword")}<select>${options.map((word,i)=>label(word,"option",`value="${i}"`)).join("")}</select></label>` : "";
        return `${selector}<dl class="feed-list">${[0,2,4].map(n=>row(n,icon(idx===0 ? "rss" : "check"))).join("")}</dl>`;
    }
    if (p.art === "rocket") return `<dl class="launcher-list">${[0,2,4].map(n=>row(n,icon(["launch","folder","code"][idx]))).join("")}</dl>`;
    if (p.art === "wallet") return `<dl class="money-list balance-${idx}">${[0,2,4].map(n=>row(n)).join("")}</dl>`;
    if (p.art === "flag") return `<dl class="event-list">${[0,2,4].map(n=>row(n)).join("")}</dl>`;
    return `<dl>${[0,2,4].map(n=>row(n)).join("")}</dl>`;
}
function demo(p) {
    const initial = {fan:1,chip:2,rss:1,wallet:1}[p.art] ?? 0;
    return `<section id="tour" tabindex="-1" aria-labelledby="tour-title" class="tour">
        ${label(p.topic,"h2",'id="tour-title"')}
        <div class="tour-body">
            <div class="choices" role="group" aria-labelledby="tour-title">
                ${p.steps.map(([title,copy],i)=>`<button type="button" aria-pressed="${initial===i}" aria-controls="frame-${i}" disabled>${label(title,"strong")}${label(copy)}</button>`).join("\n")}
            </div>
            <div class="preview-stage">
                <div class="screen glass" data-demo="${p.art || "list"}">
                    <div class="bar">${appIcon(p, "../../")}<strong>${esc(p.name)}</strong>${demoLabel()}</div>
                    ${control(p)}
                    <div aria-live="polite">
                    ${p.steps.map((step,i)=>`<div class="frame" id="frame-${i}"${i===initial?"":" hidden"}>${label(step[0],"h3")}${view(p,step,i)}</div>`).join("\n")}
                    </div>
                </div>
            </div>
        </div>
    </section>`;
}

export function productPage(p) {
    const peers = products.filter(q => q.category === p.category && p !== q);
    const related = peers.sort((a,b) => Number(b.platform.split(" ")[0]===p.platform.split(" ")[0])-Number(a.platform.split(" ")[0]===p.platform.split(" ")[0])).slice(0,3);
    return documentFor(p, `
    <div class="shell">
        <div class="breadcrumbs">
            <a href="../../#${p.anchor || p.slug}" data-local-page data-en="Products">全部产品</a>
            <span>/</span>${label(categories[p.category])}
            <button type="button" class="share" hidden>${icon("copy")}${icon("check")}${label("复制链接|Copy link")}</button>
            <span class="sr" role="status" id="copy-status"></span>
        </div>
        <section class="product-hero">
            ${pitch(p,true)}
            ${p.art ? sculpture(p,"../../",true) : `<div class="object-stage">${appIcon(p,"../../")}</div>`}
        </section>
        ${demo(p)}
        <section class="starter">
            <div><h2 data-en="Getting started">开始使用</h2>
                ${label(p.start,"p")}
                ${p.parent ? `<p>${label("上游作者与仓库：|Upstream: ")}<a href="${github + p.parent}">${esc(p.parent)}</a></p>` : ""}
            </div>
            <div class="ctas">${primary(p)}${p.guide ? `<a href="${repo(p)}/releases/tag/${p.guide.tag}" data-en="Release ${p.guide.tag}">版本记录 ${p.guide.tag}</a>` : ""}${p.download && p.site ? `<a href="${p.site}" data-en="Web version">在线版</a>` : ""}</div>
        </section>
        <section class="more"><h2 data-en="Related projects">相关项目</h2>
            <div class="product-grid">${related.map(q=>entry(q,"../../")).join("\n")}</div>
        </section>
    </div>`);
}
