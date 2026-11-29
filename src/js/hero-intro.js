export function startHeroIntro(root = document.documentElement, view = window) {
    if (root.dataset.heroIntro !== "armed") return;

    const doc = view.document;
    const art = doc.querySelector(".hero-art");
    const motion = view.matchMedia("(prefers-reduced-motion: reduce)");
    const image = art?.querySelector(root.classList.contains("theme-dark") ? ".hero-image-night" : ".hero-image-day");
    const listeners = new AbortController();
    const { signal } = listeners;
    let timeout;

    function finish() {
        delete root.dataset.heroIntro;
        listeners.abort();
        view.clearTimeout(timeout);
    }

    function skipIntro() {
        return motion.matches || doc.hidden || view.scrollY > 16
            || Boolean(view.location.hash && view.location.hash !== "#home");
    }

    function reveal() {
        if (signal.aborted || root.dataset.heroIntro !== "armed" || skipIntro() || !image.naturalWidth) {
            finish();
            return;
        }
        root.dataset.heroIntro = "playing";
        view.clearTimeout(timeout);
        // Animation end is normally enough; this also covers interrupted CSS.
        timeout = view.setTimeout(finish, 1650);
    }

    if (!image || skipIntro()) {
        finish();
        return;
    }

    art.addEventListener("animationend", event => {
        if (event.target === art && event.animationName.startsWith("garden-unroll-")) finish();
    }, { signal });
    view.addEventListener("scroll", () => { if (view.scrollY > 16) finish(); }, { signal, passive: true });
    view.addEventListener("pointerdown", finish, { signal, passive: true });
    view.addEventListener("pagehide", finish, { signal });
    view.addEventListener("hashchange", () => { if (skipIntro()) finish(); }, { signal });
    doc.addEventListener("focusin", finish, { signal });
    doc.addEventListener("visibilitychange", () => { if (doc.hidden) finish(); }, { signal });
    motion.addEventListener?.("change", () => { if (motion.matches) finish(); }, { signal });
    timeout = view.setTimeout(finish, 1100);

    if (typeof image.decode === "function") image.decode().then(reveal, finish);
    else if (image.complete) reveal();
    else {
        image.addEventListener("load", reveal, { signal, once: true });
        image.addEventListener("error", finish, { signal, once: true });
    }
}
