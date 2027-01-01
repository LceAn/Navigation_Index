(() => {

    const select = s => document.querySelector(s);
    const all = s => [...document.querySelectorAll(s)];
    const say = (zh,en) => document.documentElement.lang === "en" ? en : zh;
    const local = location.protocol === "file:";

    function switcher(container, onSelect) {
        if (!container) return;
        const buttons = [...container.querySelectorAll("button")];
        for (const [i,button] of buttons.entries()) {
            button.disabled = false;
            button.addEventListener("click", () => {
                if (button.getAttribute("aria-pressed") === "true") return;
                for (const b of buttons) {
                    b.setAttribute("aria-pressed", String(b === button));
                    const id = b.getAttribute("aria-controls");
                    if (id) document.getElementById(id).hidden = b !== button;
                }
                onSelect?.(button);
            });
            button.addEventListener("keydown", event => {
                const next = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:buttons.length-1}[event.key];
                if (typeof next !== "number") return;
                event.preventDefault();
                const target = buttons[(next + buttons.length) % buttons.length];
                target.focus();
                target.click();
            });
        }
        container.hidden = false;
    }
    switcher(select(".dock"), button => {
        document.body.className = "gallery " + button.dataset.color;
    });
    const choices = select(".choices");
    if (choices) {
        const caption = document.createElement("p");
        caption.className = "caption";
        caption.setAttribute("aria-live", "polite");
        choices.after(caption);
        const describe = () => {
            caption.textContent = choices.querySelector('[aria-pressed="true"] span').textContent;
        };
        switcher(choices, describe);
        document.addEventListener("projectlanguagechange", describe);
        describe();
    }
    function directory() {

        const input = select(".find input");
        const items = all(".project");
        const filters = all("[data-filter]");
        const params = new URLSearchParams(location.search);
        const active = filters.find(f=>f.dataset.filter === params.get("category")) || filters[0];
        const community = select(".community");
        const empty = select(".empty");
        const count = select(".count");
        const norm = text => text.normalize("NFKC").toLowerCase().replace(/[\s_.-]/g, "");
        const keywords = items.map(card => norm([card.dataset.repo,card.dataset.search,card.textContent].join(" ")));
        let category = active.dataset.filter;
        input.value = (params.get("q") || "").slice(0,input.maxLength);
        function refresh(save = false) {
            const terms = input.value.normalize("NFKC").split(/\s+/).map(norm).filter(Boolean);
            let total = 0;
            let communityCount = 0;
            items.forEach((card,i) => {
                card.hidden = !((category === "all" || category === card.dataset.kind) && terms.every(word => keywords[i].includes(word)));
                if (!card.hidden) {
                    total++;
                    if (card.dataset.kind === "community") communityCount++;
                }
            });
            for (const f of filters) f.setAttribute("aria-pressed",String(f.dataset.filter === category));
            community.hidden = communityCount === 0;
            empty.hidden = total > 0;
            count.textContent = say(`${total} 个项目`, `${total} ${total === 1 ? "project" : "projects"}`);
            input.placeholder = say("搜索产品或功能", "Find a product or feature");
            if (!save || local) return;
            const url = new URL(location.href);
            if (terms.length) url.searchParams.set("q",input.value);
            else url.searchParams.delete("q");
            if (category !== "all") url.searchParams.set("category", category);
            else url.searchParams.delete("category");
            if (items.some(card=>url.hash === "#"+card.id && card.hidden)) url.hash = "catalogue";
            history.replaceState(history.state, "", url);
        }

        function revealAnchor() {
            const item = items.find(card=>location.hash === "#" + card.id);
            if (item?.hidden) {
                category = "all";
                input.value = "";
                refresh(true);
                item.scrollIntoView({block:"center"});
            }
        }

        select(".find").hidden = select(".picker").hidden = false;
        switcher(select(".filters"), button => {
            category = button.dataset.filter;
            refresh(true);
        });
        input.addEventListener("input",event => { if (!event.isComposing) refresh(true); });
        input.addEventListener("compositionend",()=>refresh(true));
        select(".empty button").addEventListener("click",()=>{
            category = "all";
            input.value = "";
            refresh(true);
            input.focus();
        });
        document.addEventListener("keydown",event=>{
            if (event.key === "/" && !event.isComposing && !event.ctrlKey && !event.metaKey && !event.altKey &&
                !event.target.closest("input, textarea, select, [contenteditable]")) {
                event.preventDefault();
                input.focus();
            }
        });
        addEventListener("hashchange", revealAnchor);
        document.addEventListener("projectlanguagechange",()=>refresh());
        refresh();
        revealAnchor();
    }

    if (select("#catalogue")) directory();


    // Illustrations only. No device, network or account access.
    function interactiveExamples() {
        const heat = select("#heat");
        if (heat) {
            const update = () => {
                const value = Number(heat.value);
                for (const graph of all(".curve")) {
                    const x = graph.dataset.temp.split("|").map(Number);
                    const y = graph.dataset.duty.split("|").map(Number);
                    const i = Math.max(1,x.findIndex(n=>n>=value));
                    const pct = y[i-1] + (y[i]-y[i-1]) * (value-x[i-1]) / (x[i]-x[i-1]);
                    const dot = graph.querySelector(".pointer");
                    dot.setAttribute("cx",22+(value-32)*5);
                    dot.setAttribute("cy",156-pct*1.32);
                    graph.querySelector(".readout span").textContent = value+" °C";
                    graph.querySelector(".readout strong").textContent = Math.round(pct)+"%";
                }
                heat.setAttribute("aria-valuetext",value+" °C");
            };
            heat.parentElement.hidden = false;
            heat.addEventListener("input",update);
            update();
        }
        const quantity = select("#quantity");
        if (quantity) {
            const stock = all("#frame-0 dd").map(cell=>Number(cell.textContent));
            const required = all("#frame-1 dd").map(cell=>Number(cell.textContent));
            const update = () => {
                const count = Number(quantity.value);
                select("output[for=quantity]").textContent = count;
                all("#frame-1 dd").forEach((cell,i)=>{cell.textContent=required[i]*count;});
                select(".art-chip .glance strong").textContent = Math.max(0,required[1]*count-stock[1]);
                all("#frame-2 dd").forEach((cell,i)=>{
                    const missing = Math.max(0,required[i]*count-stock[i]);
                    cell.textContent = missing ? "+ "+missing : "0";
                    cell.classList.toggle("shortage",missing > 0);
                });
            };
            quantity.parentElement.hidden = false;
            quantity.addEventListener("input",update);
            update();
        }
        const keyword = select(".keyword select");
        if (keyword) {
            const update = () => {
                const word = keyword.selectedOptions[0].textContent.toLowerCase();
                let matches = 0;
                for (const row of all("#frame-1 .feed-list > div")) {
                    const matched = row.querySelector("dt").textContent.toLowerCase().includes(word);
                    row.querySelector("dd").textContent = matched ? say("命中","Match") : "—";
                    row.classList.toggle("matched",matched);
                    if (matched) matches++;
                }
                const badge = select(".art-rss .glance");
                badge.querySelector("strong").textContent = matches;
                badge.querySelector("strong + span").textContent = say("篇",matches === 1 ? "article" : "articles");
            };
            keyword.parentElement.hidden = false;
            keyword.addEventListener("change",update);
            document.addEventListener("projectlanguagechange",update);
            update();
        }
    }
    interactiveExamples();

    const share = select(".share");
    if (share && !local && navigator.clipboard?.writeText) {
        share.hidden = false;
        const status = select("#copy-status");
        let timer;
        share.addEventListener("click", async () => {
            const url = new URL(location.pathname,location.origin);
            url.searchParams.set("lang",say("zh","en"));
            try {
                await navigator.clipboard.writeText(url.href);
                status.textContent = say("已复制链接","Link copied");
                share.classList.add("copied");
                clearTimeout(timer);
                timer = setTimeout(()=>{
                    share.classList.remove("copied");
                    status.textContent = "";
                },2000);
            } catch {
                window.prompt(say("复制此链接","Copy this link"),url.href);
            }
        });
    }
})();
