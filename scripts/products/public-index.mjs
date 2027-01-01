// The public activity snapshot is a compact allowlist, never the owner's desk export.
export function publicIndex(products, snapshot) {
    if (snapshot.owner !== "LceAn" || !Array.isArray(snapshot.repositories) || !products.length) {
        throw new Error("Select the public activity snapshot");
    }
    const allowed = new Map();
    for (const item of snapshot.repositories) {
        const name = item.name;
        if (typeof name !== "string" || !/^[A-Za-z0-9_][\w.-]*$/.test(name) || name.toLowerCase() === "lcean" ||
            allowed.has(name.toLowerCase()) || typeof item.fork !== "boolean" ||
            item.archived !== false || (item.disabled ?? false) !== false || (item.private ?? false) !== false ||
            (item.visibility !== undefined && item.visibility !== "public")) {
            throw new Error("Recheck duplicate, inactive or non-public repositories");
        }
        allowed.set(name.toLowerCase(),item);
    }
    const slugs = new Set();
    const items = products.map(p => {
        const key = p.repo.toLowerCase();
        const repo = allowed.get(key);
        if (!repo || typeof p.slug !== "string" || repo.name !== p.repo || repo.fork !== !!p.parent ||
            !/^[a-z0-9-]+$/.test(p.slug) || slugs.has(p.slug) ||
            (p.parent && !/^[\w.-]+\/[\w.-]+$/.test(p.parent))) {
            throw new Error("Review names, slugs and upstream attribution");
        }
        allowed.delete(key);
        slugs.add(p.slug);
        const [zh, en, extra] = p.intro.split("|");
        if (!zh?.trim() || !en?.trim() || extra !== undefined) throw new Error("Check both descriptions");
        const row = {name:p.repo, slug:p.slug, upstream:p.parent || null, description:{zh,en}};
        if (p.guide !== undefined) {
            if (p.parent || p.site || p.download || !p.guide ||
                Object.keys(p.guide).sort().join(",") !== "revision,tag" ||
                typeof p.guide.tag !== "string" || typeof p.guide.revision !== "string" ||
                !/^v\d+\.\d+\.\d+$/.test(p.guide.tag) || !/^[0-9a-f]{40}$/.test(p.guide.revision)) {
                throw new Error("Check release guide fields");
            }
            row.guide = {tag:p.guide.tag, revision:p.guide.revision};
        }
        return row;
    });
    if (allowed.size) throw new Error("Review products missing from the gallery");
    return {version:1, owner:"LceAn", items};
}
