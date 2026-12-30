(() => {
    const url = new URL(location.href);
    const valid = value => value === "zh" || value === "en";
    const controls = document.querySelector(".language");
    const buttons = [...controls.querySelectorAll("[data-lang]")];
    const texts = [...document.querySelectorAll("[data-en]")].map(node => [node, node.textContent]);
    const homeLinks = document.querySelectorAll("[data-home]");
    const pageLinks = document.querySelectorAll("[data-local-page]");
    let stored;
    try { stored = localStorage.getItem("projectLang"); } catch { /* Storage is optional. */ }

    function setLanguage(language) {
        document.documentElement.lang = language === "en" ? "en" : "zh-CN";
        for (const [node, zh] of texts) node.textContent = language === "en" ? node.dataset.en : zh;
        for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.lang === language));
        for (const link of homeLinks) link.href = "https://www.lcean.com/?lang=" + language;
        for (const link of pageLinks) {
            const target = new URL(link.href);
            target.searchParams.set("lang", language);
            link.href = target.href;
        }
        document.dispatchEvent(new Event("projectlanguagechange"));
    }

    const query = url.searchParams.get("lang");
    setLanguage(valid(query) ? query : valid(stored) ? stored : /^zh(?:-|$)/i.test(navigator.language) ? "zh" : "en");
    controls.hidden = false;
    for (const button of buttons) {
        button.addEventListener("click", () => {
            const language = button.dataset.lang;
            setLanguage(language);
            try { localStorage.setItem("projectLang", language); } catch { /* Storage is optional. */ }
            const current = new URL(location.href);
            current.searchParams.set("lang", language);
            // Some browsers do not allow file: previews to replace history.
            try { history.replaceState(history.state, "", current); } catch { /* The translated links still work. */ }
        });
    }
})();
