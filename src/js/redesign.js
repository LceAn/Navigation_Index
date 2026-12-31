import configData from "../cfg/config.js?20261214v3";
import { localizeTree, resolveLanguage, translate } from "./i18n.js?20261231v1";
import { startHeroIntro } from "./hero-intro.js?20261129v1";
import { createCurtain } from "./curtain.js?20261214v3";

import { directoryIndex, searchTerms, matchesTerms, fragmentFor, readDestination } from "./directory.js?20261231v1";

let directoryGrid;
let pageController;
let activeHash = "";
const state = {
    currentView: "directory",
    theme: "light",
    category: "all",
    query: "",
    pageRequest: 0
};
let preference;
try { preference = localStorage.getItem("navLang"); } catch {}
let language = resolveLanguage(new URLSearchParams(location.search).get("lang"), preference, navigator.language);
const t = (text) => translate(text, language);

const fallbackBackgrounds = [
    "linear-gradient(135deg, #304b78, #7190b8)",
    "linear-gradient(135deg, #5b3d73, #d27f68)",
    "linear-gradient(135deg, #2f625e, #82a986)",
    "linear-gradient(135deg, #603d34, #d19b64)",
    "linear-gradient(135deg, #29384f, #7286a7)",
    "linear-gradient(135deg, #475a34, #b18b4f)"
];

const pageMap = {
    about: {
        path: "./src/b_html/about.html?20261231v1",
        title: "关于我",
        eyebrow: "About LceAn"
    },
    timeline: {
        path: "./src/b_html/timeline.html?20261214v3",
        title: "时间线",
        eyebrow: "Timeline"
    },
    more: {
        path: "./src/b_html/more.html?20260731v2",
        title: "更多",
        eyebrow: "More from LceAn"
    }
};

const elements = {
    root: document.documentElement,
    body: document.body,
    siteHeader: document.getElementById("site-header"),
    metaAuthor: document.getElementById("meta-author"),
    metaDescription: document.getElementById("meta-description"),
    directory: document.getElementById("directory"),
    directoryTitle: document.getElementById("directory-title"),
    sectionEyebrow: document.querySelector(".section-eyebrow"),
    directoryLabel: document.querySelector("[data-directory-label]"),
    dynamicContent: document.getElementById("dynamic-content"),
    backButton: document.querySelector("[data-back-to-directory]"),
    themeToggles: document.querySelectorAll(".theme-toggle"),
    directoryTools: document.getElementById("directory-tools"),
    search: document.getElementById("site-search"),
    filterStatus: document.getElementById("filter-status"),
    footerCopy: document.getElementById("footer-copy"),
    footerRecord: document.getElementById("footer-record")
};
let refreshHeader = () => {};
let refreshHeaderLayout = () => {};

function applySiteConfig() {
    const { site } = configData;
    document.title = `${site.title} - 个人网站导航`;
    elements.metaAuthor.content = site.author;
    elements.metaDescription.content = site.description;
    elements.footerCopy.textContent = site.copyright;
    elements.footerRecord.textContent = site.beian;
}

function updateCardLabels() {
    document.querySelectorAll(".nav-card").forEach((card) => {
        const item = configData.weblists[Number(card.dataset.index)];
        const title = (item.featured ? t("精选站点") + " · " : "") + t(item.title);
        const description = t(item.description);
        if (item.passLanguage) {
            const url = new URL(item.url);
            url.searchParams.set("lang", language);
            card.href = url.href;
        }
        card.setAttribute("aria-label", language === "en"
            ? `${title}: ${description} (opens in a new tab)`
            : `${title}：${description}（新窗口打开）`);
    });
}

function updateAboutLinks() {
    for (const link of elements.dynamicContent.querySelectorAll('.about-page a[href^="https://projects.lcean.com/"]')) {
        const url = new URL(link.href);
        url.searchParams.set("lang", language);
        link.href = url.href;
    }
}

function applyLanguage() {
    elements.root.lang = language === "zh" ? "zh-CN" : "en";
    document.title = t(`${configData.site.title} - 个人网站导航`);
    localizeTree(elements.body, language);
    document.querySelectorAll("[data-language]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });
    updateCardLabels();
    updateAboutLinks();
    setTheme(state.theme, { persist: false });
    filterDirectory();
}

function initLanguageControls() {
    document.querySelectorAll(".language-switch").forEach((group) => {
        group.hidden = false;
        group.addEventListener("click", (event) => {
            const button = event.target.closest("[data-language]");
            if (!button || button.dataset.language === language) return;
            language = button.dataset.language;
            try { localStorage.setItem("navLang", language); } catch {}
            const url = new URL(location.href);
            url.searchParams.set("lang", language);
            history.replaceState(history.state, "", url);
            applyLanguage();
            refreshHeaderLayout();
        });
    });
}

function loadDynamicPoem() {
    if (!configData.features?.poetry) return;

    const script = document.createElement("script");
    script.src = "src/js/jinrishici.js?20261231v1";
    script.async = true;
    script.addEventListener("load", () => {
        if (!window.jinrishici?.load) return;
        window.jinrishici.load((result) => {
            const content = result?.data?.content;
            const origin = result?.data?.origin;
            if (!content) return;

            const sentence = document.getElementById("poem-sentence");
            const source = document.getElementById("poem-source");
            sentence.textContent = content;
            if (source) source.textContent = "";
            if (origin && source) {
                const dynasty = origin.dynasty ? `[${origin.dynasty}] ` : "";
                const author = origin.author || "";
                const title = origin.title ? `《${origin.title}》` : "";
                source.textContent = `${dynasty}${author}${title}`.trim();
            }
        });
    }, { once: true });
    document.head.append(script);
}

function initFooterMetrics() {
    if (configData.features?.visitorCount) {
        const script = document.createElement("script");
        script.src = "src/js/busuanzi.pure.mini.js";
        script.async = true;
        document.body.append(script);
    } else {
        document.getElementById("busuanzi_container_site_pv")?.remove();
        document.getElementById("busuanzi_container_site_uv")?.remove();
    }

    const ipElement = document.getElementById("user-ip");
    if (!configData.features?.showIP) {
        document.querySelector(".footer-ip")?.remove();
        return;
    }

    fetch("https://api.ipify.org?format=json")
        .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        })
        .then((data) => {
            if (ipElement) ipElement.textContent = data.ip || "--";
        })
        .catch(() => {
            if (ipElement) ipElement.textContent = "--";
        });
}

function createCard(item, index) {
    const card = document.createElement("a");
    card.className = "nav-card";
    card.href = item.url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.dataset.category = item.category || "tools";
    card.dataset.search = directoryIndex([
        item.title, item.description, translate(item.title, "en"), translate(item.description, "en"), item.url,
        ...(Array.isArray(item.keywords) ? item.keywords : [])
    ]);
    card.dataset.index = String(index);
    card.dataset.wide = String(index < 2 || index >= configData.weblists.length - 2);

    const media = document.createElement("div");
    media.className = "card-media";
    media.style.background = fallbackBackgrounds[index % fallbackBackgrounds.length];

    const image = document.createElement("img");
    image.className = "card-image";
    image.alt = ""; // The adjacent card title identifies the link.
    image.loading = "lazy";
    image.decoding = "async";
    image.fetchPriority = "low";
    image.referrerPolicy = "no-referrer";
    image.width = 960;
    image.height = 540;
    let triedLocal = false;
    image.addEventListener("error", () => {
        // The same artwork ships with Pages, so an R2 outage needn't break a card.
        if (!triedLocal && item.img_url) {
            triedLocal = true;
            const filename = new URL(item.img_url, location.href).pathname.split("/").pop();
            image.src = `./src/img/cards/${filename}`;
            return;
        }
        image.hidden = true;
        image.removeAttribute("src");
    });
    if (item.img_url) {
        image.src = item.img_url;
    } else {
        image.hidden = true;
    }

    const copy = document.createElement("div");
    copy.className = "card-copy";

    const title = document.createElement("h3");
    title.textContent = item.title;

    const description = document.createElement("p");
    description.textContent = item.description;

    copy.append(title, description);
    media.append(image);
    card.append(media, copy);
    if (item.featured) {
        const mark = document.createElement("span");
        mark.className = "card-mark";
        mark.title = "精选站点";
        mark.setAttribute("aria-hidden", "true");
        mark.innerHTML = '<svg width="26" height="35" viewBox="0 0 26 35" fill="none"><path d="M0 0h26v32q0 3-3 1.5L13 28 3 33.5Q0 35 0 32Z" fill="currentColor"/><path d="m13 8 2.3 4.7 5.2.8-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.6 5.2-.8Z" fill="#423b23"/></svg>';
        card.append(mark);
    }
    return card;
}

function filterDirectory() {
    if (state.currentView !== "directory") return;
    const terms = searchTerms(state.query);
    let count = 0;
    document.querySelectorAll(".nav-card").forEach((card) => {
        const matches = (state.category === "all" || card.dataset.category === state.category)
            && matchesTerms(card.dataset.search, terms);
        card.hidden = !matches;
        card.classList.toggle("is-wide", card.dataset.wide === "true" && !terms.length && state.category === "all");
        if (matches) count++;
    });
    document.querySelectorAll("button[data-category]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.category === state.category));
    });
    document.querySelector(".empty-state").hidden = count !== 0;
    const showSummary = count > 0 && (terms.length > 0 || state.category !== "all");
    directoryGrid.classList.toggle("one-match", count === 1);
    document.getElementById("filter-summary").classList.toggle("sr-only", !showSummary);
    document.getElementById("reset-filters").hidden = !showSummary;
    elements.filterStatus.textContent = language === "en"
        ? `${count} ${count === 1 ? "site" : "sites"} found`
        : `找到 ${count} 个站点`;
}

function renderDirectory() {
    pageController?.abort();
    pageController = null;
    state.currentView = "directory";
    state.pageRequest++;
    refreshHeader();
    elements.directory.classList.remove("is-page-view");
    delete elements.directory.dataset.view;
    elements.directoryLabel.hidden = false;
    elements.directoryTools.hidden = false;
    elements.directoryTitle.textContent = "";
    elements.sectionEyebrow.textContent = "";
    elements.backButton.hidden = true;
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.remove("is-active"));

    // Reuse the detached cards, including their loaded images and local fallbacks.
    if (!directoryGrid) directoryGrid = buildDirectory();
    if (directoryGrid.parentNode !== elements.dynamicContent) elements.dynamicContent.replaceChildren(directoryGrid);
    localizeTree(directoryGrid, language);
    updateCardLabels();
    filterDirectory();
}

function buildDirectory() {
    const grid = document.createElement("div");
    grid.className = "cards-grid";
    grid.id = "cards-grid";

    configData.weblists.forEach((item, index) => {
        grid.append(createCard(item, index));
    });
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.hidden = true;
    empty.innerHTML = '<h3>这个角落还没找到</h3><p>试试站点名称、描述或域名，也可以换个分类。</p><button type="button">查看全部站点</button>';
    empty.querySelector("button").addEventListener("click", resetFilters);
    grid.append(empty);

    if ("IntersectionObserver" in window && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
        const arrival = new IntersectionObserver((entries) => {
            for (const { target, isIntersecting } of entries) {
                if (!isIntersecting) continue;
                arrival.unobserve(target);
                target.classList.add("arrived");
            }
        });
        grid.querySelectorAll(".nav-card").forEach(card => arrival.observe(card));
    }
    return grid;
}

function scrollToElement(element) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

function hydrateContentIcons(container) {
    // Inline artwork keeps content-page controls readable without Google Fonts.
    const paths = {
        north_east: '<path d="M6 18 18 6M6 6h12v12"/>',
        mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
        location_on: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
        language: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
        shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9S4 17 4 12V6Z"/><path d="m8 12 3 3 5-6"/>',
        database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
        code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
        workspace_premium: '<circle cx="12" cy="9" r="6"/><path d="m8 14-1 8 5-3 5 3-1-8"/>'
    };
    container.querySelectorAll("span.material-symbols-rounded").forEach((icon) => {
        const path = paths[icon.textContent.trim()];
        if (!path) return;
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "24");
        svg.setAttribute("height", "24");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.5");
        svg.setAttribute("aria-hidden", "true");
        svg.innerHTML = path;
        icon.replaceChildren(svg);
    });
}

async function loadPage(pageName) {
    if (!Object.hasOwn(pageMap, pageName)) return;
    const page = pageMap[pageName];
    pageController?.abort();
    pageController = new AbortController();

    state.currentView = pageName;
    const requestId = ++state.pageRequest;
    refreshHeader();
    elements.directory.classList.add("is-page-view");
    elements.directory.dataset.view = pageName;
    elements.directoryLabel.hidden = true;
    elements.directoryTools.hidden = true;
    elements.filterStatus.textContent = "";
    document.getElementById("filter-summary").classList.add("sr-only");
    document.getElementById("reset-filters").hidden = true;
    elements.directoryTitle.textContent = page.title;
    elements.sectionEyebrow.textContent = "";
    localizeTree(elements.directoryTitle, language);
    elements.backButton.hidden = false;
    document.querySelectorAll(".nav-link").forEach((link) => {
        link.classList.toggle("is-active", link.dataset.page === pageName);
    });

    const loading = document.createElement("p");
    loading.className = "section-loading";
    loading.textContent = "正在加载…";
    localizeTree(loading, language);
    elements.dynamicContent.replaceChildren(loading);
    elements.directoryTitle.focus({ preventScroll: true });
    scrollToElement(elements.directory);

    try {
        const response = await fetch(page.path, { signal: pageController.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const html = await response.text();
        if (requestId !== state.pageRequest) return;
        const doc = new DOMParser().parseFromString(html, "text/html");
        doc.querySelectorAll("script").forEach((script) => script.remove());

        const view = document.createElement("div");
        view.className = "content-view";
        [...doc.body.childNodes].forEach((node) => view.append(node.cloneNode(true)));
        hydrateContentIcons(view);
        localizeTree(view, language);
        elements.dynamicContent.replaceChildren(view);

        if (pageName === "about") {
            updateAboutLinks();
            hydrateVersionInfo();
        }
    } catch (error) {
        if (requestId !== state.pageRequest) return;
        const message = document.createElement("p");
        message.className = "section-error";
        message.textContent = "内容暂时无法加载，请稍后重试。";
        localizeTree(message, language);
        elements.dynamicContent.replaceChildren(message);
        console.error("Failed to load page content:", error);
    }
}

async function hydrateVersionInfo() {
    const local = document.getElementById("local-version");
    const remote = document.getElementById("remote-version");
    const status = document.getElementById("version-status");

    if (local) local.textContent = `v${configData.site.version}`;

    try {
        const response = await fetch("https://api.github.com/repos/LceAn/Navigation_Index/releases/latest");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const release = await response.json();
        const latest = release.tag_name || "未知";
        if (remote) remote.textContent = latest;
        if (status) {
            status.textContent = latest.replace(/^v/, "") === configData.site.version
                ? "已是最新版本"
                : "发现新版本";
        }
    } catch {
        if (remote) remote.textContent = "检测失败";
        if (status) status.textContent = "无法连接 GitHub";
    }
    if (remote) localizeTree(remote, language);
    if (status) localizeTree(status, language);
}

function setTheme(theme, { persist = true } = {}) {
    state.theme = theme;
    const isDark = theme === "dark";
    elements.root.classList.toggle("theme-dark", isDark);
    document.querySelector(".hero-art").setAttribute("aria-label", t(isDark ? "月色海岸山水" : "日落海岸山水"));
    document.querySelector(".hero-image-day").alt = t(isDark ? "月色下的海岸、山崖与松林" : "日落时分的海岸、山崖与松林");
    elements.themeToggles.forEach((button) => {
        button.setAttribute("aria-pressed", String(isDark));
        button.setAttribute("aria-label", t(isDark ? "切换到日间主题" : "切换到夜间主题"));
    });
    document.querySelector('meta[name="theme-color"]').content = isDark ? "#111d1b" : "#f6f4ed";
    if (persist) {
        try { localStorage.setItem("lcean-theme", theme); } catch { /* Private storage may be unavailable. */ }
    }
}

function initTheme() {
    let saved;
    try { saved = localStorage.getItem("lcean-theme"); } catch { /* Fall back to system theme. */ }
    const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    setTheme(["light", "dark"].includes(saved) ? saved : preferred, { persist: false });

    elements.themeToggles.forEach((button) => {
        button.addEventListener("click", () => setTheme(state.theme === "dark" ? "light" : "dark"));
    });
}

function initHeaderReveal() {
    let animationFrame = 0;
    let resizeFrame = 0;
    const hero = document.getElementById("home");
    const curtain = createCurtain(hero, elements.directory.querySelector(".section-shell"));
    let revealThreshold = 86;
    let isHeaderVisible = null;

    const updateHeader = () => {
        animationFrame = 0;
        const y = window.scrollY;
        curtain.paint(y);
        const shouldReveal = y > revealThreshold;

        if (shouldReveal === isHeaderVisible) return;
        isHeaderVisible = shouldReveal;
        elements.body.classList.toggle("is-header-visible", shouldReveal);
        elements.siteHeader.toggleAttribute("inert", !shouldReveal);
        elements.siteHeader.setAttribute("aria-hidden", String(!shouldReveal));
    };

    const requestUpdate = () => {
        if (animationFrame) return;
        animationFrame = window.requestAnimationFrame(updateHeader);
    };

    const recalculateThreshold = () => {
        resizeFrame = 0;
        revealThreshold = curtain.measure();
        requestUpdate();
    };

    const requestRecalculation = () => {
        if (resizeFrame) return;
        resizeFrame = window.requestAnimationFrame(recalculateThreshold);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestRecalculation);
    window.addEventListener("pageshow", recalculateThreshold);
    curtain.motion.addEventListener?.("change", requestRecalculation);
    if ("ResizeObserver" in window) {
        new ResizeObserver(requestRecalculation).observe(hero);
    }
    refreshHeader = requestUpdate;
    refreshHeaderLayout = requestRecalculation;
    recalculateThreshold();
}

function destinationHash(view) {
    return fragmentFor({ view, category: state.category, query: state.query });
}

function recordView(view, replace = false) {
    const hash = destinationHash(view);
    if (hash === location.hash) return;
    const url = new URL(location.href);
    url.hash = hash;
    try {
        // Keep typing and category clicks in one history entry.
        if (replace) history.replaceState(history.state, "", url);
        else history.pushState(null, "", url);
        activeHash = location.hash;
    } catch {
        // Sandboxed previews and rate-limited history must not disable navigation.
    }
}

function resetFilters() {
    state.category = "all";
    state.query = elements.search.value = "";
    updateFilters();
    elements.search.focus({ preventScroll: true });
}

function updateFilters() {
    filterDirectory();
    recordView("directory", true);
}

function displayDestination(view, { focus = false, initial = false, search = false } = {}) {
    if (Object.hasOwn(pageMap, view)) {
        loadPage(view);
        return;
    }
    if (!directoryGrid || state.currentView !== "directory") renderDirectory();
    else filterDirectory();
    if (view === "home") {
        if (!initial) scrollToElement(document.getElementById("home"));
        return;
    }
    if (search) elements.search.focus({ preventScroll: true });
    else if (focus) {
        const button = document.querySelector('button[data-category][aria-pressed="true"]');
        button?.focus({ preventScroll: true });
    }
    scrollToElement(elements.directory);
}

function restoreDestination(initial = false) {
    // A traversal may dispatch both popstate and hashchange, in that order.
    if (!initial && activeHash === location.hash) return;
    activeHash = location.hash;
    const { view, category, query } = readDestination(activeHash);
    state.category = category;
    state.query = elements.search.value = query;
    displayDestination(view, { initial, focus: !initial });
}

function navigate(view, options) {
    recordView(view);
    displayDestination(view, options);
}

function bindNavigation() {
    document.getElementById("reset-filters").addEventListener("click", resetFilters);
    window.addEventListener("popstate", () => restoreDestination());
    window.addEventListener("hashchange", () => restoreDestination());
    document.querySelectorAll("[data-page]").forEach((button) => {
        button.addEventListener("click", () => navigate(button.dataset.page));
    });
    elements.backButton.addEventListener("click", () => navigate("directory", { focus: true }));
    document.querySelectorAll('a[href="#home"], a[href="#directory"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            navigate(link.hash.slice(1), { focus: true });
        });
    });
    document.querySelectorAll("button[data-category]").forEach((button) => {
        button.addEventListener("click", () => {
            state.category = button.dataset.category;
            updateFilters();
        });
    });
    function search() {
        state.query = elements.search.value;
        updateFilters();
    }
    elements.search.addEventListener("input", event => { if (!event.isComposing) search(); });
    elements.search.addEventListener("compositionend", search);
    elements.search.addEventListener("keydown", event => {
        if (event.isComposing || event.key !== "Escape") return;
        event.preventDefault();
        if (elements.search.value) elements.search.value = "";
        else state.category = "all";
        search();
    });
    document.addEventListener("keydown", (event) => {
        const target = event.target;
        if (event.defaultPrevented || event.isComposing || event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey
            || target.closest("input, textarea, select, [contenteditable]")) return;
        event.preventDefault();
        navigate("directory", { search: true });
    });
}

function init() {
    applySiteConfig();
    initTheme();
    initLanguageControls();
    initHeaderReveal();
    bindNavigation();
    restoreDestination(true);
    applyLanguage();
    startHeroIntro();
    const deferNonCritical = window.requestIdleCallback
        ? (callback) => window.requestIdleCallback(callback, { timeout: 1500 })
        : (callback) => window.setTimeout(callback, 0);

    deferNonCritical(loadDynamicPoem);
    deferNonCritical(initFooterMetrics);
}

init();
