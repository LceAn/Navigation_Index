(() => {
    const root = document.documentElement;
    const system = matchMedia("(prefers-color-scheme: dark)");
    const storageKey = "projectTheme";
    let preference;
    let toggle;
    try { preference = localStorage.getItem(storageKey); } catch { /* Storage is optional. */ }
    if (preference !== "light" && preference !== "dark") preference = null;

    const labels = {
        zh: { light: "切换到日间模式", dark: "切换到夜间模式" },
        en: { light: "Switch to light mode", dark: "Switch to dark mode" }
    };
    const opposite = theme => theme === "dark" ? "light" : "dark";
    function syncLabel() {
        if (!toggle) return;
        const label = labels[root.lang === "en" ? "en" : "zh"][opposite(root.dataset.theme)];
        toggle.setAttribute("aria-label", label);
        toggle.title = label;
    }
    function applyTheme() {
        const theme = preference || (system.matches ? "dark" : "light");
        root.dataset.theme = theme;
        const themeColor = document.querySelector('meta[name="theme-color"]');
        if (themeColor) themeColor.content = themeColor.dataset?.[theme] || (theme === "dark" ? "#11181e" : "#edf4f0");
        syncLabel();
    }

    // Set the palette before the stylesheet is loaded to avoid a flash on reload.
    applyTheme();
    system.addEventListener("change", applyTheme);
    document.addEventListener("projectlanguagechange", syncLabel);
    document.addEventListener("DOMContentLoaded", () => {
        toggle = document.querySelector(".theme-toggle");
        syncLabel();
        toggle.hidden = false;
        toggle.addEventListener("click", () => {
            preference = opposite(root.dataset.theme);
            try { localStorage.setItem(storageKey, preference); } catch { /* Storage is optional. */ }
            applyTheme();
        });
    });
})();
