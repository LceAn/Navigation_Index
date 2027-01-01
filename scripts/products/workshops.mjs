import { icon } from "./icons.mjs";
import { label as l } from "./copy.mjs";

const choices = (labels, selected=0) => `<div class="mini-switch" role="group" hidden>
    ${labels.map((label,i)=>l(label,"button",`type="button" aria-pressed="${selected===i}"`)).join("")}</div>`;
const note = text => l(text,"p",'class="note"');
const samplePlate = (name,content) => `<div class="work-sample ${name}">
    ${content}${l("交互示例 · 模拟数据|Interactive example · sample data","small",'class="sample"')}</div>`;
const snippet = lines => `<pre><code>${lines.map(text=>l(text)).join("\n")}</code></pre>`;
const single = (type,markup) => `<div class="${type}">${markup}</div>`;

function digest() {
    const posts = [
        ["08:15", "可变字体入门|Getting started with variable fonts","设计周刊|Design Weekly",0],
        ["09:30", "设计系统手记|Field notes on design systems", "开源笔记|Open Notes",1],
        ["11:20", "中文字体排印|Typesetting Chinese fonts","技术日报|Tech Daily",2]
    ];
    return `<div class="paper-feed">
        <div class="edition-line">${icon("rss")}${l("今日摘读|Today’s digest")}<time>08:00 — 12:00</time></div>
        <div class="query-row">${l("提醒词|Notify me about")}${choices(["字体|Fonts","设计|Design","中文|Chinese"])}
            <output data-hits>2 / 3</output></div>
        ${posts.map(([time,name,author,i])=>`<div data-post="${i}" class="post${i===1?"":" hit"}">
            <time>${time}</time><div>${l(name,"h3")}${l(author,"small")}</div>
            <span class="hit-flag">${icon("check")}${l("命中|Match")}</span>
        </div>`).join("")}
        ${l("示例数据|Sample data","small",'class="sample"')}
    </div>`;
}
function schedule() {
    return samplePlate("cron-pad",`${choices(["每小时|Hourly","每天|Daily","每月|Monthly"],1)}
        <div class="fields">${["秒|SEC","分|MIN","时|HR","日|DAY","月|MON","周|DOW"].map((t,i)=>
            `<div><b>${["0","30","8","*","*","*"][i]}</b>${l(t)}</div>`).join("")}</div>
        <output data-cron>${l("每天 08:30|Daily at 08:30")}</output>`);
}
const worklog = (command,lines) => single("console",`<div class="shell-title"><i></i><i></i><i></i><span>${command}</span></div>${snippet(lines)}`);

// Each example is self-contained; no accounts, devices, shells or remote services.
export function fieldGuide(p,{pitch,lead,section,sample,hint,steps}) {
    const tour = (format="columns")=>section(p.topic,steps(format));
    const workshop = (classes,work,format) => lead(classes,pitch+work) + tour(format);
    switch (p.slug) {
        case "rss-reader":
            return lead("digest", `${pitch}${digest()}`) + section(p.topic,
                `<div class="rss-flow">${["RSS · Atom · JSON Feed","字体 / 中文|Fonts / Chinese","Telegram · 飞书 · 钉钉|Telegram · Lark · DingTalk"].map((tag,i)=>
                    `<div>${l(tag,"small")}${l(p.steps[i][0],"h3")}${note(p.steps[i][1])}</div>`).join("")}</div>`);
        case "ftp-studio":
            return workshop("dropzone", samplePlate("transfer",`<div class="directory-path">${icon("folder")} Studio / Drop</div>
                ${choices(["只读|Read only","可写入|Writable"],1)}
                <div class="transfer-files">${["cover.png","photo.zip","take.mov"].map((n,i)=>
                    `<label>${n}<progress max="100" value="${[100,64,28][i]}"></progress><b>${[100,64,28][i]}%</b></label>`).join("")}</div>
                <output>${l("允许上传文件|Uploads allowed")}</output>`));
        case "ufi-tools":
            return workshop("airwaves",single("radio",`<div class="signal"><b>5G</b><strong>−82</strong><small>dBm</small>
                <div>${[1,2,3,4,5].map(n=>`<i style="--h:${n}"></i>`).join("")}</div></div>${sample()}`));
        case "cron-expression":
            return workshop("scheduler",schedule());
        case "steam-library":
            return workshop("playtime",samplePlate("game-shelf",`${choices(["时长|Playtime","成就|Achievements"])}
                <ol>${["Orbit","Skybound","Fern"].map((name,i)=>`<li>
                    <span class="game-disc">${icon(["nodes","launch","spark"][i])}</span><b>${name}</b>
                    <meter value="${[106,42,16][i]}" max="106"></meter><span>${[106,42,16][i]} h</span>
                </li>`).join("")}</ol>`));
        case "selection-menu":
            return workshop("reader", samplePlate("quotation",`
                <blockquote>The <mark>Aurora</mark> moves like a ribbon of light.</blockquote>
                ${choices(["搜索|Search","复制|Copy","翻译|Translate"],2)}
                <output>Aurora → 极光</output>`));
        case "linux-clean":
            return lead("capacity",`${pitch}<div class="storage">
                ${l("磁盘使用量|Disk usage")}<div><b>104</b> / 128 GB</div>
                <meter max="128" value="104"></meter>${sample()}</div>`) +
                section(p.topic,`<div class="case-row">${steps("checks")}${worklog("dry run",[
                "› 预览清理范围|› Preview cleanup scope","  24 个候选项|  24 candidates","  1.8 GB","✓ 未删除文件|✓ No files deleted"
            ])}</div>`);
        case "init-system":
            return workshop("bootstrap",samplePlate("boot",`${choices(["检测|Detect","环境|Environment","记录|Log"])}
                ${worklog("init · Linux",["› system","  Linux / APT","✓ 镜像可用|✓ Mirror available"]) }`),"checks");

        case "upload-to-github":
            return workshop("changes",single("diff",`<div>${icon("upload")} sample-app <strong>feature</strong></div>
                ${["index.html","style.css","notes.md"].map((name,i)=>`<div><b>${i===2?"A":"M"}</b>${name}<i>+${[12,18,6][i]}</i></div>`).join("")}
                <footer>Update UI ${sample()}</footer>`),"checks");
        case "code-snippet":
            return lead("editor",pitch) + section(p.topic,`<div class="editorial-code">${p.steps.map(([topic,copy],i)=>
                `<div><div>${l(topic,"h3")}${note(copy)}</div>${worklog(["app.py","banner.py","hello.sh"][i],[
                    ["from flask import Flask","","def create_app():","    return Flask(__name__)"],
                    ["name = 'Sample'","version = '1.0'","print(f'{name} v{version}')"],
                    ["#!/usr/bin/env bash","echo 'Ready'"]
                ][i])}</div>`).join("")}</div>${sample()}`);
        case "random-characters":
            return workshop("type-lab",samplePlate("strings",`
                <output data-pattern>FJ7AB8X2</output><div class="slider">
                <label for="length">${l("长度|Length")}</label><input id="length" type="range" min="4" max="24" step="1" value="8">
                <output for="length">8</output></div>
                ${l("换一组|Shuffle","button",'type="button" data-shuffle hidden')}
                ${hint("仅用于预览字符组合。|For previewing character groups only.")}`));
        case "openclaw-sync":
            return lead("branches",`${pitch}<div class="commit-trail">
                ${["10:30 · Guide","13:20 · Style","15:45 · Notes"].map((v,i)=>`<div><b>${v}</b>
                ${l(["远端|Remote","修改|Modified","本机|Local"][i])}</div>`).join("")}${sample()}</div>`)+tour("lines");
        case "routing-lists":
            return lead("library",pitch) + section(p.topic, `<div class="binder">${p.steps.map(([title,copy,...parts],i)=>
                `<div>${icon(["folder","code","link"][i])}<div>${l(title,"h3")}${note(copy)}</div>
                <div>${[1,3,5].map(n=>l(parts[n])).join("")}</div></div>`).join("")}</div>${sample()}`);
        case "qinglong-scripts":
            return workshop("agenda",single("planner",`<header>${icon("calendar")}${l("一天的安排|Daily schedule")}</header>
                ${["08:30","12:00","19:30"].map((time,i)=>`<div><time>${time}</time>
                ${l(p.steps[0][2+2*i])}<b>${p.steps[0][3+2*i]}</b></div>`).join("")}${sample()}`));
        case "md-link-check":
            return workshop("proofreader",samplePlate("report",`<div class="file-tab">${icon("link")} README.md</div>
                <div class="paragraph-lines"><div>01 &nbsp; # Project</div><div>02 &nbsp; [Home] <b>200</b></div>
                <div>03 &nbsp; <mark>[Example]</mark> <b data-result>404</b></div><div>04 &nbsp; [Guide] <b>200</b></div></div>
                <div class="proof-action"><output>11 / 12</output>${l("模拟修复并复查|Simulate fix & recheck","button",'type="button" data-recheck hidden')}</div>`),"checks");
        case "dashplay":
            return workshop("windscreen",single("dash-display",`<div>${icon("car")}<b>09:41</b></div>
                <div>${["drive","signal","grid"].map((s,i)=>`<div>${icon(s)}${["OneCloud","Wi-Fi","Web"][i]}</div>`).join("")}</div>
                ${sample()}`));
        case "hermes-agent":
            return workshop("chat",single("thread",`${l("把这三份材料整理成一篇笔记。|Turn these three sources into a note.","p")}
                <div>${icon("spark")}${l("沿用上次的格式？|Use the same format as last time?")}</div>
                ${l("对，中文，简短的 Markdown。|Yes. Concise Markdown in Chinese.","p")}
                ${sample()}`));
        case "riscv-boards":
            return lead("postcard",`${pitch}
                <div class="postmark"><span>RISC-V</span>${icon("board")}<strong>RV</strong>${l("开发板漂流|Board relay")}${sample()}</div>`) +
                section(p.topic,steps("relay"));
        default:
            throw new Error("Please design a story for " + p.slug);
    }
}
