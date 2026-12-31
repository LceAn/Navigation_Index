// Keep the search in the fragment. Only the selected language belongs in the request URL.
const views = new Set(["directory", "home", "about", "timeline", "more"]);
const categories = new Set(["all", "life", "dev", "tools"]);
const boundedQuery = value => (value || "").replace(/[\u0000-\u001f\u007f]+/g, " ").slice(0, 160);

export function readDestination(hash) {
    const fragment = hash.replace(/^#/, "");
    const index = fragment.indexOf("?");
    const view = index < 0 ? fragment : fragment.slice(0, index);
    const params = new URLSearchParams(index < 0 ? "" : fragment.slice(index + 1));
    const category = params.get("category");
    if (!views.has(view)) return { view: "home", category: "all", query: "" };
    return {
        view,
        category: categories.has(category) ? category : "all",
        query: boundedQuery(params.get("q"))
    };
}

export function fragmentFor({ view, category, query }) {
    const params = new URLSearchParams();
    if (categories.has(category) && category !== "all") params.set("category", category);
    if (query?.trim()) params.set("q", boundedQuery(query));
    const suffix = params.toString();
    return "#" + (views.has(view) ? view : "home") + (suffix ? "?" + suffix : "");
}

const normalize = text => String(text).normalize("NFKC").toLowerCase();
const compact = text => text.replace(/[-_.]/g, "");

export function directoryIndex(fields) {
    // Do not join unrelated words across the boundary between a title and a URL.
    return fields.filter(Boolean).map(field => normalize(field).split(/\s+/))
        .flat().map(word => [word, compact(word)]).flat().join(" ");
}

export function searchTerms(value) {
    return [...new Set(normalize(boundedQuery(value)).split(/\s+/).filter(Boolean))];
}

export function matchesTerms(index, terms) {
    return terms.every(term => index.includes(term));
}
