// The page keeps its natural scroll distance. Both leaves use the same
// progress, so a reversal never has to wait for a transition to finish.
const clamp = n => Math.max(0, Math.min(n, 1));
function smooth(n) {
    const t = clamp(n);
    return t * t * (3 - 2 * t);
}

export function opening(progress) {
    const t = clamp(progress);
    return {
        travel: t * (.36 + .64 * t),
        opacity: 1 - smooth((t - .18) / .78),
        hint: 1 - smooth(t * 4.5),
        edge: smooth(t * 7),
        verse: 1 - smooth(t * 4),
        lead: t === 1 ? 0 : .185 * Math.sin(Math.PI * t)
    };
}

export function createCurtain(hero, sheet) {
    const copy = hero.querySelector(".hero-copy");
    const art = hero.querySelector(".hero-art");
    const poem = hero.querySelector(".hero-poem");
    const hint = hero.querySelector(".hero-bottom");
    const masthead = hero.querySelector(".hero-masthead");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = matchMedia("(max-width: 820px)");
    let distance = 0, left, right, lift, previous;

    function reset() {
        hero.style.removeProperty("--edge");
        sheet.style.removeProperty("transform");
        for (const leaf of [copy, art, poem, hint]) {
            leaf.style.removeProperty("transform");
            leaf.style.removeProperty("opacity");
            leaf.style.removeProperty("visibility");
        }
    }

    // Only measure on initial layout, resize or preference changes.
    function measure() {
        previous = undefined;
        const height = hero.offsetHeight;
        const width = hero.offsetWidth;
        const compact = narrow.matches;
        distance = motion.matches || height > window.innerHeight * 1.07 ? 0 : height * .86;
        if (!distance) {
            reset();
            return masthead.offsetHeight;
        }
        left = compact ? width * .53 : copy.offsetWidth + copy.offsetLeft + 35;
        right = compact ? width * .62 : art.offsetWidth;
        lift = distance * (compact ? .28 : .49);
        return Math.max(masthead.offsetHeight, distance * .72);
    }

    function paint(offset) {
        if (!distance) return;
        const p = clamp(offset / distance);
        if (p === previous) return;
        previous = p;
        if (p === 0) return reset();

        const { travel, opacity, hint: hintOpacity, edge, verse, lead } = opening(p);
        copy.style.transform = `translate3d(${-left * travel}px,${lift * p}px,0)`;
        art.style.transform = `translate3d(${right * travel}px,${lift * p * .55}px,0)`;
        // Advance the contents, never the #directory scroll target. The lead
        // returns to zero before arriving, so anchors and focus stay stable.
        sheet.style.transform = lead ? `translate3d(0,${-distance * lead}px,0)` : "";
        hero.style.setProperty("--edge", String(edge));
        // Let the verse linger inside the frame until it has faded.
        poem.style.transform = verse ? `translate3d(${-right * travel * .72}px,0,0)` : "";
        poem.style.opacity = String(verse);
        copy.style.opacity = art.style.opacity = String(opacity);
        copy.style.visibility = art.style.visibility = opacity ? "" : "hidden";
        hint.style.opacity = String(hintOpacity);
        hint.style.visibility = hintOpacity ? "" : "hidden";
    }

    return { motion, measure, paint };
}
