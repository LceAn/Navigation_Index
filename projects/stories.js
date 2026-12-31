// Product pages only. All illustrations run against fixture data in this page.
(() => {
    const $ = (s, el=document) => el.querySelector(s);
    const all = (s, el=document) => [...el.querySelectorAll(s)];
    const say = (zh,en) => document.documentElement.lang === "en" ? en : zh;
    const onLanguage = fn => document.addEventListener("projectlanguagechange",fn);

    function segmented(group, changed) {
        const buttons = all("button",group);
        function choose(index) {
            buttons.forEach((button,i)=>{
                button.setAttribute("aria-pressed",String(i===index));
                const panel = button.getAttribute("aria-controls");
                if (panel) document.getElementById(panel).hidden = i!==index;
            });
            changed?.(index);
        }
        buttons.forEach((button,i)=>{
            button.addEventListener("click",()=>choose(i));
            button.addEventListener("keydown",e=>{
                const to = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:buttons.length-1}[e.key];
                if (typeof to !== "number") return;
                e.preventDefault();
                const other = buttons[(to+buttons.length)%buttons.length];
                other.focus();
                other.click();
            });
        });
        const initial = buttons.findIndex(b=>b.getAttribute("aria-pressed")==="true");
        choose(Math.max(0,initial));
        group.hidden = false;
        onLanguage(()=>changed?.(buttons.findIndex(b=>b.getAttribute("aria-pressed")==="true")));
    }

    for (const group of all(".strip-switch")) segmented(group);
    const pictures = all(".magnify img, .horizon img");
    for (const img of pictures) {
        img.dataset.original = img.getAttribute("src");
        img.dataset.altZh = img.alt;
    }
    function variants() {
        const en = document.documentElement.lang === "en";
        const night = document.documentElement.dataset.theme === "dark";
        for (const img of pictures) {
            const d = img.dataset;
            const src = (night && en && d.shotEnDark) || (night && d.shotDark)
                || (en && d.shotEn) || d.original;
            if (img.getAttribute("src") !== src) img.src = src;
            img.alt = en && d.altEn ? d.altEn : d.altZh;
            const link = img.closest(".magnify");
            if (link) link.href = src;
        }
    }
    if (pictures.length) {
        variants();
        onLanguage(variants);
        new MutationObserver(variants).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    }
    const viewer = $(".viewer");
    if (viewer?.showModal) {
        const links = all(".magnify");
        const image = $(".pan img",viewer);
        const pane = $(".pan",viewer);
        const prev = $("[data-prev]",viewer);
        const next = $("[data-next]",viewer);
        const zoomButton = $("[data-zoom]",viewer);
        let index = 0;
        prev.hidden = next.hidden = links.length < 2;
        function zoom(on) {
            zoomButton.setAttribute("aria-pressed",String(on));
            pane.classList.toggle("native",on);
            pane.scrollTo(0,0);
        }
        function move(i) {
            index = (i+links.length)%links.length;
            const source = $("img",links[index]);
            image.src = source.src;
            image.alt = source.alt;
            $("#image-caption",viewer).textContent = (links.length>1 ? `${index+1} / ${links.length} · ` : "") + source.alt;
            zoom(false);
        }
        links.forEach((link,i)=>link.addEventListener("click",e=>{
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            move(i);
            viewer.showModal();
        }));
        prev.addEventListener("click",()=>move(index-1));
        next.addEventListener("click",()=>move(index+1));
        $("[data-close]",viewer).addEventListener("click",()=>viewer.close());
        viewer.addEventListener("click",e=>{if(e.target===viewer) viewer.close();});
        viewer.addEventListener("keydown",e=>{
            if (pane.classList.contains("native") && e.target===pane) return;
            if (e.key==="ArrowLeft" || e.key==="ArrowRight") {
                e.preventDefault();
                move(index+(e.key==="ArrowLeft"?-1:1));
            }
        });
        const toggle = () => zoom(!pane.classList.contains("native"));
        zoomButton.addEventListener("click",toggle);
        image.addEventListener("click",toggle);
    }

    function initSample() {
        const controls = $(".mini-switch");
        const product = document.body.dataset.product;
        switch(product) {
            case "rss-reader":
                segmented(controls,i=>{
                    let count=0;
                    for (const post of all(".post")) {
                        const hit = [[0,2],[1],[2]][i].includes(Number(post.dataset.post));
                        post.classList.toggle("hit",hit);
                        if (hit) count++;
                    }
                    $("[data-hits]").textContent = count+" / 3";
                });
                break;
            case "cron-expression":
                segmented(controls,i=>{
                    const spec = ["0 0 * * * *","0 30 8 * * *","0 0 9 1 * *"][i];
                    all(".fields b").forEach((b,j)=>{
                        b.textContent = spec.split(" ")[j];
                        b.classList.toggle("fixed",b.textContent!=="*");
                    });
                    $("[data-cron]").textContent = say(["每小时整点","每天 08:30","每月 1 日 09:00"],
                        ["On the hour","Daily at 08:30","09:00 on the first of each month"])[i];
                });
                break;
            case "ftp-studio":
                segmented(controls,i=>{
                    $(".transfer output").textContent = i ? say("允许上传文件","Uploads allowed") : say("只允许读取文件","Downloads only");
                    $(".transfer").classList.toggle("locked",!i);
                });
                break;
            case "steam-library":
                segmented(controls,i=>{
                    all(".game-shelf li").forEach((item,j)=>{
                        const score = [[36,48],[8,12],[5,10]][j];
                        const hours = [106,42,16][j];
                        $("meter",item).max = i ? score[1] : 106;
                        $("meter",item).value = i ? score[0] : hours;
                        $("span:last-child",item).textContent = i ? score.join(" / ") : hours+" h";
                    });
                });
                break;

            case "selection-menu":
                segmented(controls,i=>{
                    $(".quotation output").textContent = [
                        say("搜索词：Aurora","Search for: Aurora"),
                        say("复制预览：Aurora","Copy preview: Aurora"),
                        "Aurora → 极光"][i];
                });
                break;
            case "init-system":
                segmented(controls,i=>{
                    const lines=[
                        ["› system","  Linux / APT",say("✓ 镜像可用","✓ Mirror available")],
                        ["› shell","  Zsh / Oh My Zsh",say("✓ 插件就绪","✓ Plugins ready")],
                        ["› changes",say("  保留已有配置","  Existing files kept"),say("✓ 已记录新增项","✓ Additions logged")]
                    ][i];
                    all(".boot pre span").forEach((node,k)=>{node.textContent = lines[k];});
                });
                break;
            case "random-characters": {
                const size=$("#length"), button=$("[data-shuffle]");
                const preview=()=>{
                    const pool="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
                    const bytes=crypto.getRandomValues(new Uint8Array(Number(size.value)));
                    $("[data-pattern]").textContent=Array.from(bytes,b=>pool[b%pool.length]).join("");
                    $("output[for=length]").value=size.value;
                };
                size.addEventListener("input",preview);
                button.addEventListener("click",preview);
                button.hidden=false;
                preview();
                break;
            }
            case "md-link-check": {
                const btn=$("[data-recheck]");
                let repaired=false;
                function report() {
                    $(".report").classList.toggle("repaired",repaired);
                    $("[data-result]").textContent=repaired?"200":"404";
                    $(".report output").textContent=repaired?"12 / 12":"11 / 12";
                    btn.textContent=repaired?say("重置示例","Reset example"):say("模拟修复并复查","Simulate fix & recheck");
                }
                btn.hidden=false;
                btn.addEventListener("click",()=>{repaired=!repaired;report();});
                onLanguage(report);
                break;
            }

            case "lite-monitor":
                segmented(controls,i=>{
                    const parts = [["CPU 28%","GPU 42%","FPS 60"],["RAM 54%","C: 61%","D: 42%"],["↓ 8.2 MB/s","↑ 1.6 MB/s","Wi-Fi"]][i];
                    all(".ticker span").forEach((node,j)=>{node.textContent=parts[j];});
                });
                break;
            case "countdown": {
                let timer;
                function tick() {
                    clearTimeout(timer);
                    if (document.hidden) return;
                    const now = new Date(), year=now.getFullYear();
                    const end=+new Date(year+1,0,1), start=+new Date(year,0,1);
                    const seconds=Math.ceil((end-now)/1000);
                    const pct=(now-start)/(end-start);
                    const numbers=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
                    const units=say(["天","小时","分","秒"],["Days","Hours","Min","Sec"]);
                    const outputs = numbers.map((value,i)=>{
                        const part=document.createElement("span");
                        const unit=document.createElement("small");
                        part.textContent=String(value).padStart(2,"0");
                        unit.textContent=units[i];
                        part.append(unit);
                        return part;
                    });
                    $("[data-clock]").replaceChildren(...outputs);
                    $(".timepiece progress").value=pct;
                    $("[data-year]").textContent=year+" → "+(year+1)+"   ·   "+(pct*100).toFixed(3)+"%";
                    timer=setTimeout(tick,1010-now.getMilliseconds());
                }
                onLanguage(tick);
                document.addEventListener("visibilitychange",tick);
                tick();
                break;
            }
        }
    }
    initSample();
})();
