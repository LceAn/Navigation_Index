import { icon } from "./icons.mjs";
import { esc, en, zh, label as l } from "./copy.mjs";
import { screens } from "./screens.mjs";
import { fieldGuide } from "./workshops.mjs";

// The masthead, publishing metadata and viewer are shared. The actual narrative
// belongs to each product. There is deliberately no fallback "large icon" page.
export function viewer() {
    return `
    <dialog class="viewer" aria-labelledby="image-caption">
        <div class="viewer-tools">
            <button type="button" data-prev aria-label="上一张 / Previous">←</button>
            <span id="image-caption" aria-live="polite"></span>
            <button type="button" data-next aria-label="下一张 / Next">→</button>
            <button type="button" data-zoom aria-pressed="false">1:1</button>
            <button type="button" data-close aria-label="关闭 / Close" autofocus>×</button>
        </div>
        <div class="pan" tabindex="0"><img alt=""></div>
    </dialog>`;
}

const flags = (items) => `<div class="annotations">${items.map(t=>l(t)).join("")}</div>`;
const numeral = i => String(i+1).padStart(2,"0");
const hint = s => l(s,"p",'class="aside"');
const section = (title, body, extra="") => `<section class="chapter ${extra}" id="tour" tabindex="-1">
    ${l(title,"h2")}${body}</section>`;
function shot(slug, key, lead = false) {
    const {src,dark,en:english,enDark,width,height,caption} = screens[slug][key];
    const variants = Object.entries({dark,en:english,"en-dark":enDark}).filter(([,v])=>v)
        .map(([name,it])=>`data-shot-${name}="../../screens/${it}"`).join(" ");
    return `<figure class="capture capture-${key}">
        <a href="../../screens/${src}" class="magnify" aria-haspopup="dialog">
            <img width="${width}" height="${height}" alt="${esc(zh(caption))}" data-alt-en="${esc(en(caption))}"
                 src="../../screens/${src}" ${variants} ${lead ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>
            <span class="expand" aria-hidden="true">↗</span>${l("放大截图|Enlarge screenshot","span",'class="sr"')}
        </a>${l(caption,"figcaption")}
    </figure>`;
}

function sequence(p, type="lines") {
    return `<ol class="sequence ${type}">${p.steps.map(([title,copy],i)=>`<li>
        <span class="order">${numeral(i)}</span><div>${l(title,"h3")}${l(copy,"p")}</div>
    </li>`).join("")}</ol>`;
}

function switchboard(p, shots, title, initial=0) {
    return `<div class="switchboard">
        <div class="strip-switch" role="group" aria-label="${esc(title)}" hidden>${shots.map(([key,name],i)=>
            l(name,"button",`type="button" aria-pressed="${i===initial}" aria-controls="capture-${key}"`)).join("")}</div>
        ${shots.map(([key],i)=>`<div id="capture-${key}"${i===initial?"":" hidden"}>${shot(p.slug,key,i===initial)}</div>`).join("")}
    </div>`;
}

function lead(type, content) {
    return `<section class="opening ${type}">${content}</section>`;
}
const sample = () => l("示例数据|Sample data","small",'class="sample"');

export function story(p, {pitch, demo}) {
    const photo = (key, urgent) => shot(p.slug, key, urgent);
    const slides = (...a) => switchboard(p,...a);
    const steps = type => sequence(p,type);
    switch (p.slug) {
        case "fanspeed":
            return lead("thermal", `${pitch}<div class="instrument">
                ${slides([["dashboard","仪表盘|Dashboard"],["modes","快捷模式|Profiles"],["curve","曲线编辑|Curve editor"]],"FanSpeed")}
            </div>`) + demo();
        case "tokentracker":
            return lead("usage", `${pitch}
                <div class="usage-report">${photo("overview",true)}
                ${flags(["Claude Code","Codex","Cursor","Gemini CLI"])}</div>`) + demo();
        case "personal-erp":
            return lead("calendar", `${pitch}${photo("month",true)}`) +
                section("12 月 19 日，钱花在哪儿了？|What happened on December 19?",
                    `${hint("跟着一笔旅行开销，从月历查到当天的两笔支出。图中是虚构家庭的示例数据。|Trace a trip from the month view to two individual entries. These screenshots use sample data from a fictional household.")}
                    <div class="daybook">${["calendar","day","ledger"].map(key=>photo(key)).join("")}</div>
                    <div class="flow-story"><div>${l("把一天放回整个月。|Step back to the whole month.","h2")}
                    ${hint("收入分成房租、饮食、交通和旅行。顺着橙色的分支，看到月底还能留下多少。|Follow the branches from income to housing, food, transit and travel. The orange branch shows what’s left.")}
                    </div>${photo("flow")}</div>`,"journal");

        case "local-navigation":
            return lead("portal", `${pitch}<div class="browser-paper">
                ${slides([["home","搜索首页|Search home"],["services","展开导航|Service directory"]],"Local Navigation",1)}
                </div>`) + section(p.topic, steps("columns"));
        case "bot-list":
            return lead("workbench", `<div>${pitch}<div class="component-count">${sample()}
                    <b data-need>8</b><span>× 100 nF</span>${l("待补电容|capacitors needed")}</div></div>
                <div class="pcb">${photo("mobile",true)}<span class="chip-name">C1 · 100 nF<br>R1 · 10 kΩ</span></div>`) + demo();
        case "solve-ai-ctf":
            return lead("competition", `<div class="logline">
                <span>${icon("flag")}${l("比赛记录|Contest journal")}</span>
                <span>09:00 — 10:40</span>${sample()}</div>
                ${pitch}
                <div class="scoreboard">${photo("overview",true)}
                    <ol>${p.steps.map(([step],i)=>`<li><time>${["09:00","10:06","10:40"][i]}</time>${l(step)}</li>`).join("")}</ol>
                </div>`) +
                section("从开赛到复盘|From kick-off to debrief",`<div class="match-log">
                    ${["board","timeline",null].map((key,i)=>`<div class="checkpoint">
                        <div><time>${["09:00","10:06","10:40"][i]}</time>
                        ${l(p.steps[i][0],"h3")}${l(p.steps[i][1],"p")}</div>
                        ${key ? photo(key) : `<div class="recap">${icon("flag")}<b>Alpha</b><span>40 min</span>
                            ${l("3 篇笔记|3 notes")}${sample()}</div>`}
                    </div>`).join("")}</div>`,"match");
        case "ggdesk":
            return lead("shortcut", `<div class="keys"><kbd>Ctrl</kbd><kbd>Alt</kbd><kbd>G</kbd></div>
                ${pitch}${photo("launcher",true)}`) + section(p.topic,`<div class="launcher-actions">${p.steps.map(([name,desc,a,b],i)=>
                    `<div>${icon(["launch","folder","code"][i])}${l(name,"h3")}${l(desc,"p")}<div>${l(a)}${l(b,"b")}</div></div>`).join("")}</div>${sample()}`);

        case "netpanel":
            return lead("rack", `${pitch}
                <div class="rack-body">${photo("switches",true)}
                    <div class="ports">${Array.from({length:8},(_,i)=>`<i>${numeral(i)}</i>`).join("")}</div>
                </div>`) + section(p.topic,`<div class="case-row">${photo("ports")}${steps()}</div>`);
        case "tailnet-panel":
            return lead("latency", `${pitch}
                <div class="trace">${sample()}${[["Tokyo",36],["Singapore",68],["Sydney",128]].map(([city,delay])=>
                    `<div><strong>${city}</strong><i style="--delay:${delay/1.28}%"></i><b>${delay} ms</b></div>`).join("")}</div>`) +
                section(p.topic,`<div class="case-row">${steps()}${photo("route")}</div>`);
        case "store-app-guard":
            return lead("recovery", `${pitch}${photo("health",true)}`) +
                section(p.topic,`<div class="case-row">${photo("settings")}${steps("checks")}</div>`);
        case "docker-status":
            return lead("containers", `${pitch}${photo("host",true)}`) + section(p.topic,
                `<div class="resources">${p.steps.map(([name,copy,...cells],i)=>`<div>${l(name,"h3")}
                    <dl>${[0,2,4].map((n,j)=>`<div><dt>${cells[n]}</dt>
                        <dd style="--load:${[[8,46,12],[11,36,97],[90,3,15]][i][j]}%">${cells[n+1]}</dd></div>`).join("")}</dl>${l(copy,"p")}</div>`).join("")}
                    </div>${sample()}`);
        case "xterminal":
            return lead("telemetry", `${photo("host",true)}<div>${pitch}${flags(["Go","Linux","JSON"])}</div>`) +
                section(p.topic,`<div class="gauges">${p.steps.map(([t,c,key,val])=>
                    `<div>${l(t,"h3")}<b>${val}</b>${l(key)}${l(c,"p")}</div>`).join("")}</div>${sample()}`);
        case "mountmate":
            return lead("drives", `${pitch}<div class="mac-desktop"><div>${icon("drive")}${icon("signal")}<span>09:41</span></div>
                ${photo("menu",true)}</div>`) + section(p.topic,steps("columns"));
        case "lite-monitor":
            return lead("taskbar", `${pitch}${photo("taskbar",true)}`) +
                section(p.topic,`<div class="work-sample compact-bar">
                    <div class="mini-switch" role="group" hidden>${p.steps.map(([title],i)=>
                        l(title,"button",`type="button" aria-pressed="${i===0}"`)).join("")}</div>
                    <div class="ticker">${icon("monitor")}<span>CPU 28%</span><span>GPU 42%</span><span>FPS 60</span><time>09:41</time></div>
                    ${sample()}</div>`);
        case "navigation-index":
            return lead("horizon", `<div>${pitch}</div>
                <img src="../../screens/hero-landscape-day.webp" data-shot-dark="../../screens/hero-landscape-night.webp"
                    width="1536" height="1024" fetchpriority="high" alt="">`) + section(p.topic,steps("columns"));
        case "countdown":
            return lead("new-year", `${pitch}<div class="timepiece">
                <div data-clock>${l("距离新年|Until the new year")}</div>
                <progress max="1" value="0"></progress>
                <small data-year></small>
                </div>`) + section(p.topic,`<div class="case-row">${photo("year")}${steps()}</div>`);
        default:
            return fieldGuide(p,{pitch, lead, section, sample, hint, steps});
    }
}
