const get = id => document.getElementById(id);
const isEnglish = () => document.documentElement.lang === "en";
const say = (zh, en) => isEnglish() ? en : zh;
const locale = () => say("zh-CN", "en");
const oneDay = 86_400_000;
const formatDate = (date, options = { dateStyle: "medium" }) =>
    new Intl.DateTimeFormat(locale(), { ...options, timeZone: "UTC" }).format(new Date(date));
const formatNumber = n => new Intl.NumberFormat(locale()).format(n);
const contributionLabel = n => say(`${formatNumber(n)} 次贡献`, `${formatNumber(n)} ${n === 1 ? "contribution" : "contributions"}`);
const note = {
    Navigation_Index: ["个人导航与项目展厅。", "My site directory and project gallery."],
    LocalNavigationPage: ["局域网服务、本地模型、MCP 和 Skills 的统一入口。", "A start page for local services, models, MCP and skills."],
    TokenTracker: ["AI 编码用量与成本统计；社区分支。", "AI coding usage and cost tracking; community fork."],
    netpanel: ["自托管的局域网设备与交换机管理面板。", "Self-hosted management for LAN devices and switches."],
    FixStoreApps: ["排查无法启动的 Microsoft Store 应用。", "Repair Microsoft Store apps that fail to launch."],
    "solve-ai-ctf": ["面向 CTF 比赛与练习的解题工作台。", "A workbench for CTF competitions and practice."],
    "RSS-Reader": ["自托管订阅与关键词通知。", "Self-hosted feed subscriptions and keyword notifications."],
    BOT_list: ["把器件型号、库存和项目采购清单放在一起。", "One place for part numbers, stock levels and project bills of materials."],
    "UTools-Beautifier": ["UFI-TOOLS 的界面与插件管理扩展。", "UI and plugin-management tweaks for UFI-TOOLS."],
    xterminal: ["轻量的 Linux 系统状态面板。", "A lightweight Linux system status panel."],
    EnhancedTextSelectionMenu: ["浏览器选中文字后的快捷菜单。", "Browser actions for selected text."],
    GGDesk: ["桌面快捷方式启动器。", "A desktop shortcut launcher."],
    UploadToGithub: ["用 Python 简化 GitHub 推送。", "A Python helper for GitHub pushes."],
    Steam_Inventory_List: ["浏览 Steam 用户的游戏列表。", "Browse a Steam user's game list."],
    RandomCharacterGeneration: ["自定义字符集的随机字符串生成器。", "Random strings with a configurable character set."],
    "qinglong-scripts": ["青龙面板脚本合集。", "A collection of QingLong Panel scripts."],
    "proxy-filter-rules": ["Quantumult X 与 Surge 的分流规则。", "Routing rules for Quantumult X and Surge."],
    "openclaw-sync": ["在多设备间同步 OpenClaw 配置。", "Sync OpenClaw configuration across devices."],
    LinuxClean: ["辅助清理 Linux 常用软件。", "A cleanup helper for common Linux software."],
    initsystem: ["Linux 系统初始化脚本。", "Linux system initialization scripts."],
    DockerStatusWeb: ["在网页上查看 Docker 容器状态。", "View Docker container status in a browser."],
    CronExpression: ["带图形界面的 Cron 表达式生成器。", "A desktop GUI for generating cron expressions."],
    Countdown: ["浏览器倒计时页面。", "A browser-based countdown."],
    CodeSnippet: ["常用代码片段与示例。", "Reusable code snippets and examples."]
};

let snapshot;
let days = [];
let calendarTime;
let syncState = "loading";
let liveFinished = false;
let snapshotFinished = false;
let checking = false;
let lastAttempt = 0;
const syncInterval = 60_000;
let filter = "all";
let activeIndex;
let buttons = [];
let monthLabels = [];

function selectDay(index, focus = false) {
    if (!buttons[index]) return;
    if (buttons[activeIndex]) {
        buttons[activeIndex].tabIndex = -1;
        buttons[activeIndex].setAttribute("aria-pressed", "false");
    }
    activeIndex = index;
    buttons[index].tabIndex = 0;
    buttons[index].setAttribute("aria-pressed", "true");
    const [date, count] = days[index];
    get("calendar-day").textContent = `${formatDate(date)} · ${contributionLabel(count)}`;
    if (focus) buttons[index].focus();
}

function renderCalendar(chosenDate) {
    const grid = get("calendar-grid");
    const scroller = get("calendar-scroll");
    const scrollLeft = scroller.scrollLeft;
    const followLatest = !buttons.length || scroller.scrollWidth - scroller.clientWidth - scrollLeft < 12;
    const hadFocus = grid.contains(document.activeElement);
    const initialOffset = new Date(days[0][0]).getUTCDay();
    grid.style.setProperty("--weeks", Math.ceil((days.length + initialOffset) / 7));
    const nodes = document.createDocumentFragment();
    let lastMonthCol = -3;
    let lastMonth = "";
    monthLabels = [];
    buttons = days.map(([date, , shade], index) => {
        const slot = index + initialOffset;
        const week = Math.floor(slot / 7) + 1;
        const month = date.slice(0, 7);
        if (month !== lastMonth && week - lastMonthCol >= 3) {
            const label = document.createElement("span");
            label.className = "calendar-month";
            label.style.gridColumn = week;
            label.style.gridRow = 1;
            label.setAttribute("aria-hidden", "true");
            nodes.append(label);
            monthLabels.push([date, label]);
            lastMonth = month;
            lastMonthCol = week;
        }
        const button = document.createElement("button");
        button.type = "button";
        button.className = "calendar-day";
        button.dataset.level = shade;
        button.tabIndex = -1;
        button.setAttribute("aria-pressed", "false");
        button.style.gridColumn = week;
        button.style.gridRow = slot % 7 + 2;
        button.addEventListener("click", () => selectDay(index));
        button.addEventListener("keydown", event => {
            const offsets = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };
            let target;
            if (event.key === "Home") target = 0;
            else if (event.key === "End") target = days.length - 1;
            else if (Object.hasOwn(offsets, event.key)) target = index + offsets[event.key];
            else return;
            event.preventDefault();
            selectDay(Math.min(Math.max(target, 0), days.length - 1), true);
        });
        nodes.append(button);
        return button;
    });
    grid.replaceChildren(nodes);
    get("calendar-content").hidden = false;
    const preservedIndex = chosenDate ? days.findIndex(([date]) => date === chosenDate) : -1;
    activeIndex = preservedIndex < 0 ? days.length - 1 : preservedIndex;
    updateCalendarLabels();
    scroller.scrollLeft = followLatest ? scroller.scrollWidth : scrollLeft;
    if (hadFocus) buttons[activeIndex]?.focus({ preventScroll: true });
}

function updateCalendarLabels() {
    get("calendar-range").textContent = `${formatDate(days[0][0])} – ${formatDate(days.at(-1)[0])} · UTC`;
    get("calendar-count").textContent = contributionLabel(days.reduce((acc, [, n]) => acc + n, 0));
    for (const [date, label] of monthLabels) label.textContent = formatDate(date, { month: "short" });
    const dayLabel = new Intl.DateTimeFormat(locale(), { dateStyle: "long", timeZone: "UTC" });
    for (const [index, button] of buttons.entries()) {
        const [date, count, shade] = days[index];
        const text = `${dayLabel.format(new Date(date))} · ${contributionLabel(count)}`;
        button.title = text;
        button.dataset.level = shade;
        button.setAttribute("aria-label", text);
    }
    selectDay(activeIndex);
}

function renderSyncStatus() {
    const status = get("calendar-sync");
    const noData = !days.length;
    const finished = liveFinished && snapshotFinished;
    get("activity-loading").hidden = !noData || finished;
    get("activity-error").hidden = !noData || !finished;
    status.dataset.state = syncState;
    if (!calendarTime) {
        status.textContent = "";
        return;
    }
    const stamp = new Intl.DateTimeFormat(locale(), {
        dateStyle: "medium", timeStyle: "medium", timeZone: "Asia/Shanghai"
    }).format(new Date(calendarTime));
    if (syncState === "live") {
        status.textContent = say(`已与 GitHub 同步 · ${stamp}（北京时间）`, `Synced with GitHub · ${stamp} (UTC+8)`);
    } else if (syncState === "loading") {
        status.textContent = say("正在同步 GitHub · 暂显上次数据", "Syncing with GitHub · showing saved data");
    } else {
        status.textContent = say(`暂未同步 · 上次数据 ${stamp}（北京时间）`, `Sync unavailable · last data ${stamp} (UTC+8)`);
    }
}

function showCalendar(nextDays, timestamp, state) {
    if (!Array.isArray(nextDays) || nextDays.length < 360 || nextDays.length > 372
        || !Number.isFinite(Date.parse(timestamp)) || nextDays.some(day => !Array.isArray(day)
            || !/^\d{4}-\d{2}-\d{2}$/.test(day[0]) || !Number.isSafeInteger(day[1])
            || !Number.isInteger(day[2]) || day[2] < 0 || day[2] > 4)) {
        throw new Error("Invalid calendar data");
    }
    const dateChanged = days.length !== nextDays.length || days.some(([date], i) => date !== nextDays[i][0]);
    const valuesChanged = dateChanged || days.some(([, count, shade], i) => count !== nextDays[i][1] || shade !== nextDays[i][2]);
    const chosenDate = activeIndex === days.length - 1 ? null : days[activeIndex]?.[0];
    days = nextDays;
    calendarTime = timestamp;
    syncState = state;
    if (dateChanged) renderCalendar(chosenDate);
    else if (valuesChanged) updateCalendarLabels();
    renderSyncStatus();
}

function node(tag, text, cls) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
}

function renderRepos() {
    const cutoff = new Date(Date.parse(snapshot.generated) - 90 * oneDay).toISOString().slice(0, 10);
    const query = get("repo-search").value.trim().toLocaleLowerCase();
    const filterTest = {
        all: () => true,
        recent: repo => !repo.archived && repo.pushed >= cutoff,
        original: repo => !repo.fork,
        fork: repo => repo.fork
    };
    const repos = snapshot.repositories.filter(repo => filterTest[filter](repo) &&
        [repo.name, repo.language, ...(Object.hasOwn(note, repo.name) ? note[repo.name] : [])]
            .join(" ").toLocaleLowerCase().includes(query));
    for (const button of document.querySelectorAll("[data-filter]")) {
        button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
    }
    const rows = document.createDocumentFragment();
    for (const repo of repos) {
        const row = node("li", null, "repo-row");
        const details = node("div");
        const heading = node("h3");
        const link = node("a", repo.name);
        link.href = repo.name === "solve-ai-ctf"
            ? `../?lang=${say("zh", "en")}#solve-ai-ctf`
            : `https://github.com/LceAn/${encodeURIComponent(repo.name)}`;
        heading.append(link);
        details.append(heading);
        if (Object.hasOwn(note, repo.name)) details.append(node("p", say(...note[repo.name])));
        const meta = node("div", null, "repo-meta");
        if (repo.archived) meta.append(node("span", say("已归档", "Archived")));
        else if (repo.fork) meta.append(node("span", say("上游分支", "Fork")));
        if (repo.language) meta.append(node("span", repo.language));
        if (repo.pushed) {
            const time = node("time", repo.pushed);
            time.dateTime = repo.pushed;
            time.title = say("最近推送", "Last pushed");
            meta.append(time);
        }
        row.append(details, meta);
        rows.append(row);
    }
    get("repo-list").replaceChildren(rows);
    get("repo-status").textContent = repos.length
        ? say(`显示 ${repos.length} / ${snapshot.repositories.length} 个项目`, `Showing ${repos.length} of ${snapshot.repositories.length} projects`)
        : say("没有匹配的项目，试试其他关键词或分类。", "No matching projects. Try a different search or filter.");
}

async function loadSnapshot() {
    const response = await fetch(new URL("./github.json?v=20261130", import.meta.url));
    if (!response.ok) throw new Error("Snapshot unavailable");
    snapshot = await response.json();
    if (!days.length) showCalendar(snapshot.days, snapshot.generated, liveFinished ? "stale" : "loading");
    get("repository-tools").hidden = false;
    renderRepos();
    get("repo-search").addEventListener("input", renderRepos);
    for (const button of document.querySelectorAll("[data-filter]")) {
        button.addEventListener("click", () => {
            filter = button.dataset.filter;
            renderRepos();
        });
    }
}

async function refreshCalendar() {
    if (checking || document.hidden) return;
    checking = true;
    lastAttempt = Date.now();
    try {
        const response = await fetch("/api/contributions", { cache: "no-store", signal: AbortSignal.timeout(13_000) });
        if (!response.ok) throw new Error("Live calendar unavailable");
        const { days: latestDays, updatedAt } = await response.json();
        const live = response.headers.get("X-Calendar-Status") === "live";
        if (!calendarTime || Date.parse(updatedAt) >= Date.parse(calendarTime)) {
            showCalendar(latestDays, updatedAt, live ? "live" : "stale");
        } else {
            syncState = "stale";
        }
    } catch {
        syncState = "stale";
    } finally {
        checking = false;
        liveFinished = true;
        renderSyncStatus();
    }
}

document.addEventListener("projectlanguagechange", () => {
    if (days.length) updateCalendarLabels();
    if (snapshot) renderRepos();
    renderSyncStatus();
});

loadSnapshot().catch(() => {}).finally(() => {
    snapshotFinished = true;
    renderSyncStatus();
});
refreshCalendar();
setInterval(refreshCalendar, syncInterval);
document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Date.now() - lastAttempt >= 30_000) refreshCalendar();
});
