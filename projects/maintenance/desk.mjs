import { catalogue } from "../activity/products.js?v=20261231";
import { owner, dayOf, addDays, classify, orderRows, normalizePlan, normalizePlans, privateRepository, productStatus } from "./model.mjs?v=20261231";

const get = id => document.getElementById(id);
const tr = (zh, en) => document.documentElement.lang === "en" ? en : zh;
const storeKey = "lcean-maintenance-plans-v1";
let plans = {};
try { plans = normalizePlans(JSON.parse(localStorage.getItem(storeKey) || "{}")); } catch {}
let publicRows = [];
let privateRows = [];
let privateToken = "";
let publicStamp = null;
let publicState = "loading";
let privateState = "off";
let filter = "due";
let selectedId = null;
let busy = false;
let privateRequest;

function element(tag, content, cls) {
    const node = document.createElement(tag);
    if (content != null) node.textContent = content;
    if (cls) node.className = cls;
    return node;
}

const repositories = () => [...new Map([...publicRows, ...privateRows].map(repo => [repo.id, repo])).values()];
const timestamp = value => new Intl.DateTimeFormat(tr("zh-CN", "en"), {
    timeZone: "Asia/Shanghai", dateStyle: "medium", timeStyle: "short"
}).format(new Date(value));

function notify(text) {
    const status = get("desk-feedback");
    status.textContent = text;
    status.hidden = false;
}

function savePlans() {
    try {
        localStorage.setItem(storeKey, JSON.stringify(plans));
        return true;
    } catch {
        notify(tr("浏览器不允许保存，记录暂留在此页；请先导出。", "Browser storage is blocked. Export these changes before closing the page."));
        return false;
    }
}

function renderSync() {
    const when = publicStamp ? ` · ${timestamp(publicStamp)}` : "";
    get("public-sync").textContent = ({
        loading: tr("正在读取公开仓库…", "Loading public repositories…"),
        live: tr("公开仓库 · GitHub 同步", "Public repositories · GitHub sync") + when,
        snapshot: tr("公开仓库 · 使用上次快照", "Public repositories · saved snapshot") + when,
        error: tr("公开仓库暂不可用", "Public repositories unavailable"),
        signin: tr("浏览器登录已失效，请重新打开维护台", "Session expired. Reopen the maintenance desk.")
    })[publicState];
    get("private-sync").textContent = privateState === "on"
        ? tr(`私有仓库 · 本次读取 ${privateRows.length} 个`, `Private repositories · ${privateRows.length} loaded`)
        : privateState === "error" ? tr("私有仓库读取失败 · 请重连", "Private sync failed · reconnect")
        : tr("私有仓库 · 尚未接入", "Private repositories · not connected");
}

function badgeText(row) {
    if (row.status === "inactive") return ({
        archived: tr("已归档", "Archived"), disabled: tr("已禁用", "Disabled"),
        paused: tr("已暂停", "Paused"), fork: tr("Fork · 默认不跟踪", "Fork · not tracked")
    })[row.reason];
    if (row.reason === "unknown") return tr("需要首次回访", "First review needed");
    if (row.delta < 0) return tr(`超期 ${-row.delta} 天`, `${-row.delta}d overdue`);
    if (row.delta === 0) return tr("今天回访", "Due today");
    return tr(`${row.delta} 天后回访`, `Due in ${row.delta}d`);
}

function facts(row) {
    const work = row.repo.openWork;
    const lines = [
        row.pushed ? tr(`最近推送 ${row.pushed}`, `Last pushed ${row.pushed}`) : tr("无可用推送日期", "No push date available"),
        work == null ? tr("Issue / PR 数未知", "Open work unknown") : tr(`${work} 个未关闭 Issue / PR`, `${work} open issues / PRs`)
    ];
    if (row.due) {
        lines.push(tr(`复查日 ${row.due}`, `Review ${row.due}`));
        const base = row.reason === "deferred" ? tr("已延后", "Deferred")
            : row.reason === "reviewed" ? tr(`上次回访 ${row.plan.reviewed} + ${row.plan.period} 天`, `Reviewed ${row.plan.reviewed} + ${row.plan.period}d`)
                : tr(`推送日 + ${row.plan.period} 天`, `Push date + ${row.plan.period}d`);
        lines.push(base);
    }
    return lines.join(" · ");
}

function openPlan(row) {
    selectedId = row.repo.id;
    get("edit-title").textContent = row.repo.name;
    get("edit-facts").textContent = facts(row);
    get("plan-mode").value = row.plan.mode;
    get("plan-period").value = String(row.plan.period);
    get("plan-snooze").value = row.plan.snooze ?? "";
    get("plan-note").value = row.plan.note;
    get("plan-mode").disabled = row.repo.archived || row.repo.disabled;
    get("edit-form").querySelector("[name=review]").disabled = row.repo.archived || row.repo.disabled;
    get("edit-dialog").showModal();
}

function render() {
    renderSync();
    const today = dayOf();
    const rows = orderRows(repositories().map(repo => ({ repo, ...classify(repo, plans[repo.id], today), ...productStatus(repo, catalogue) })));
    const counts = { due: 0, soon: 0, ok: 0, inactive: 0, missing: rows.filter(row => row.missing).length, all: rows.length };
    for (const row of rows) counts[row.status]++;
    for (const filterButton of get("desk-tabs").querySelectorAll("button[data-filter]")) {
        const key = filterButton.dataset.filter;
        get("count-" + key).textContent = publicState === "loading" && !rows.length ? "—" : counts[key];
        filterButton.setAttribute("aria-pressed", String(key === filter));
    }
    const q = get("desk-search").value.trim().toLowerCase();
    const visible = rows.filter(({ repo, status, plan, missing, product }) =>
        (filter === "all" || filter === status || (filter === "missing" && missing))
        && [repo.name, plan.note, product?.name, ...(product?.kind || [])].some(text => text?.toLowerCase().includes(q)));
    const list = document.createDocumentFragment();
    for (const row of visible) {
        const li = element("li", null, "desk-row");
        const content = element("div");
        const name = element("div", null, "desk-name");
        const badge = element("span", badgeText(row), "desk-badge");
        badge.dataset.status = row.status;
        name.append(element("h3", row.repo.name), element("span", row.repo.private ? tr("私有", "Private") : tr("公开", "Public"), "desk-badge"), badge);
        content.append(name, element("p", facts(row)));
        if (row.plan.note) content.append(element("p", tr("下一步：", "Next: ") + row.plan.note, "desk-note"));
        const actions = element("div", null, "desk-actions");
        const edit = element("button", tr("回访计划", "Review plan"), "desk-button");
        edit.type = "button";
        edit.setAttribute("aria-label", `${row.repo.name} · ${edit.textContent}`);
        edit.addEventListener("click", () => openPlan(row));
        actions.append(edit);
        if (row.product) {
            const page = element("a", tr("产品介绍", "Product page"), "product-info");
            page.href = `../products/${row.product.slug}/?lang=${tr("zh", "en")}`;
            page.setAttribute("aria-label", row.repo.name + " · " + page.textContent);
            actions.append(page);
        }
        if (!row.repo.disabled) {
            const link = element("a", "GitHub", "profile");
            link.href = `https://github.com/${owner}/${encodeURIComponent(row.repo.name)}`;
            link.setAttribute("aria-label", row.repo.name + " · GitHub");
            link.referrerPolicy = "no-referrer";
            actions.append(link);
        }
        li.append(content, actions);
        list.append(li);
    }
    get("desk-list").replaceChildren(list);
    get("queue-state").textContent = visible.length
        ? tr(`显示 ${visible.length} / ${rows.length} 个仓库`, `Showing ${visible.length} of ${rows.length} repositories`)
        : publicState === "loading" && !rows.length ? tr("正在加载项目……", "Loading projects…")
        : !rows.length ? tr("没有可用的仓库数据。", "No repository data available.")
        : q ? tr("找不到匹配项；也可以切换到「全部」。", "No match. Try the All filter.")
        : filter === "missing" ? tr("当前公开清单没有待补的产品介绍。", "No missing pages in the current public list.")
        : filter === "due" ? tr("当前没有到期的回访。", "No reviews due.")
        : tr("这个状态下没有仓库。", "No repositories in this status.");
}

function validPublicData(data) {
    return Array.isArray(data?.repositories) && Number.isFinite(Date.parse(data.updatedAt))
        && data.repositories.every(row => Number.isSafeInteger(row?.id) && row.id > 0 && /^[\w.-]{1,100}$/.test(row.name) && row.private === false);
}

async function refreshPublic() {
    try {
        const response = await fetch("./api/repositories", { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(12_000) });
        if (response.type === "opaqueredirect" || response.status === 403) {
            publicState = "signin";
            disconnectPrivate();
            return;
        }
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!validPublicData(data)) throw new Error();
        publicRows = data.repositories;
        publicStamp = data.updatedAt;
        publicState = response.headers.get("X-Maintenance-Status") === "live" ? "live" : "snapshot";
    } catch {
        try {
            if (!publicRows.length) {
                const response = await fetch("./snapshot.json?v=20261231", { signal: AbortSignal.timeout(8_000) });
                if (!response.ok) throw new Error();
                const data = await response.json();
                if (!validPublicData(data)) throw new Error();
                publicRows = data.repositories;
                publicStamp = data.updatedAt;
            }
            publicState = "snapshot";
        } catch { publicState = "error"; }
    } finally { render(); }
}

async function fetchPrivate(token, signal) {
    const session = await fetch("./api/session", { redirect: "manual", cache: "no-store", signal });
    if (session.status !== 204) throw new Error("access");
    const read = url => fetch(url, {
        signal, redirect: "error", cache: "no-store", credentials: "omit",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" }
    });
    const identity = await read("https://api.github.com/user");
    if (!identity.ok || (await identity.json()).login?.toLowerCase() !== owner.toLowerCase()) throw new Error("identity");
    const rows = [];
    for (let page = 1; page <= 10; page++) {
        const response = await read(`https://api.github.com/user/repos?affiliation=owner&visibility=private&per_page=100&page=${page}`);
        if (!response.ok) throw new Error("github");
        const batch = await response.json();
        if (!Array.isArray(batch)) throw new Error("github");
        rows.push(...batch.map(privateRepository).filter(Boolean));
        if (!response.headers.get("Link")?.includes('rel="next"')) return rows;
    }
    throw new Error("incomplete");
}

function disconnectPrivate() {
    privateRequest?.abort();
    privateToken = "";
    privateRows = [];
    privateState = "off";
    get("private-token").value = "";
    get("private-error").hidden = true;
    render();
}

async function connect(token) {
    privateRequest?.abort();
    const request = new AbortController();
    privateRequest = request;
    get("private-submit").disabled = true;
    get("private-error").hidden = true;
    try {
        const rows = await fetchPrivate(token, AbortSignal.any([request.signal, AbortSignal.timeout(30_000)]));
        if (request.signal.aborted) return;
        privateRows = rows;
        privateToken = token;
        privateState = "on";
        get("private-dialog").close();
    } catch (error) {
        if (request.signal.aborted) return;
        privateRows = [];
        privateToken = "";
        privateState = "error";
        const status = get("private-error");
        status.textContent = error.message === "access"
            ? tr("请先重新登录维护台。", "Sign into the maintenance desk again.")
            : tr("读取失败。请检查令牌账户、有效期和所选仓库。", "Could not read repositories. Check the token’s owner, expiry and repository access.");
        status.hidden = false;
    } finally {
        if (privateRequest === request) get("private-submit").disabled = false;
        render();
    }
}

get("desk-tabs").addEventListener("click", event => {
    const button = event.target.closest("button[data-filter]");
    if (button) { filter = button.dataset.filter; render(); }
});
get("desk-search").addEventListener("input", render);
get("edit-form").addEventListener("submit", event => {
    event.preventDefault();
    if (selectedId == null) return;
    const today = dayOf();
    const reviewed = event.submitter?.name === "review";
    const mode = get("plan-mode").value;
    plans[selectedId] = normalizePlan({
        ...plans[selectedId], mode: reviewed && mode === "default" && repositories().find(repo => repo.id === selectedId)?.fork ? "track" : mode,
        period: Number(get("plan-period").value), note: get("plan-note").value,
        snooze: reviewed ? null : get("plan-snooze").value,
        ...(reviewed ? { reviewed: today } : {})
    }, today);
    if (savePlans()) notify(reviewed ? tr("已记为今天回访。", "Reviewed today.") : tr("回访计划已保存。", "Review plan saved."));
    get("edit-dialog").close();
    render();
});

get("connect-private").addEventListener("click", () => {
    get("private-dialog").showModal();
});
get("private-form").addEventListener("submit", event => {
    event.preventDefault();
    const input = get("private-token");
    const token = input.value.trim();
    input.value = "";
    if (!/^github_pat_[A-Za-z0-9_]{20,255}$/.test(token)) {
        get("private-error").textContent = tr("请使用 GitHub 细粒度令牌。", "Use a fine-grained GitHub token.");
        get("private-error").hidden = false;
        return;
    }
    connect(token);
});
get("forget-private").addEventListener("click", () => { disconnectPrivate(); get("private-dialog").close(); });
get("private-dialog").addEventListener("close", () => {
    get("private-token").value = "";
    if (get("private-submit").disabled) privateRequest?.abort();
});
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => get(button.dataset.close).close()));
get("refresh-repos").addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    get("refresh-repos").disabled = true;
    try { await refreshPublic(); if (privateToken) await connect(privateToken); }
    finally { busy = false; get("refresh-repos").disabled = false; }
});
get("export-plans").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, plans }, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `lcean-review-plans-${dayOf()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
});
get("import-plans").addEventListener("click", () => get("plan-file").click());
get("plan-file").addEventListener("change", async event => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
        if (file.size > 2_000_000) throw new Error();
        const payload = JSON.parse(await file.text());
        if (payload.version !== 1 || !payload.plans || typeof payload.plans !== "object" || Array.isArray(payload.plans)) throw new Error();
        const merged = normalizePlans(payload.plans);
        // Preserve current local decisions where an imported record has the same repository ID.
        plans = { ...merged, ...plans };
        if (savePlans()) notify(tr("导入完成，同仓库的本机记录优先。", "Import complete. Existing local records take precedence."));
        render();
    } catch { notify(tr("打不开这份备份，请选用维护台导出的 JSON。", "Could not read this backup. Choose an export from the desk.")); }
});
document.addEventListener("projectlanguagechange", render);
window.addEventListener("storage", event => {
    if (event.key === storeKey) {
        try { plans = normalizePlans(JSON.parse(event.newValue || "{}")); render(); } catch {}
    }
});
render();
refreshPublic();
