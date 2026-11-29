const source = "https://github.com/users/LceAn/contributions";
const apiPath = "/api/contributions";
const dayMs = 86_400_000;
const freshnessMs = 30_000;

function attribute(tag, name) {
    return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

export function parseContributions(html) {
    const tips = new Map();
    for (const [, tag, caption] of html.matchAll(/(<tool-tip\b[^>]*>)([^<]*)<\/tool-tip>/gi)) {
        const id = attribute(tag, "for");
        const value = caption.trim().match(/^(No|[\d,]+) contributions? on\b/i)?.[1];
        if (id && value) tips.set(id, value.toLowerCase() === "no" ? 0 : Number(value.replaceAll(",", "")));
    }
    const dates = new Map();
    for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/gi)) {
        const date = attribute(tag, "data-date");
        const shade = attribute(tag, "data-level");
        const count = tips.get(attribute(tag, "id"));
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || !Number.isFinite(Date.parse(date))
            || !/^[0-4]$/.test(shade ?? "") || !Number.isSafeInteger(count)
            || (count === 0) !== (shade === "0") || dates.has(date)) {
            throw new Error("Could not validate GitHub contribution day");
        }
        dates.set(date, [date, count, Number(shade)]);
    }
    const days = [...dates.values()].sort(([a], [b]) => a.localeCompare(b));
    if (!days.length || days.some(([date], i) => i > 0 && Date.parse(date) - Date.parse(days[i - 1][0]) !== dayMs)) {
        throw new Error("GitHub returned an empty or discontinuous calendar");
    }
    return days;
}

export async function fetchPublicContributions(fetcher = fetch) {
    const response = await fetcher(source, {
        headers: {
            Accept: "text/html",
            "Accept-Language": "en-US",
            "User-Agent": "LceAn public project activity"
        },
        redirect: "manual",
        cache: "no-store",
        signal: AbortSignal.timeout(8_000)
    });
    if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
    const days = parseContributions(await response.text());
    const updatedAt = new Date().toISOString();
    const lastDayAge = Date.parse(updatedAt) - Date.parse(days.at(-1)[0]);
    if (days.length < 360 || days.length > 372 || lastDayAge > 2 * dayMs || lastDayAge < -dayMs) {
        throw new Error("GitHub returned an incomplete or out-of-date calendar");
    }
    return { updatedAt, days };
}

export async function serveContributions(request, context, { cache, fetcher } = {}) {
    if (!["GET", "HEAD"].includes(request.method)) {
        return new Response(null, { status: 405, headers: { Allow: "GET, HEAD", "Cache-Control": "no-store" } });
    }
    // Ignore the caller's query and headers; this is shared public data for one fixed account.
    const key = new Request(new URL(apiPath, request.url));
    const cached = cache ? await cache.match(key).catch(() => null) : null;

    const reply = (response, status) => new Response(request.method === "HEAD" ? null : response.body, {
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            "X-Calendar-Status": status
        }
    });
    const age = cached ? Date.now() - Date.parse(cached.headers.get("Last-Modified") || "") : Infinity;
    if (age >= 0 && age < freshnessMs) return reply(cached, "live");
    try {
        const result = await fetchPublicContributions(fetcher);
        const response = Response.json(result, {
            headers: {
                "Cache-Control": "public, max-age=86400",
                "Last-Modified": new Date(result.updatedAt).toUTCString()
            }
        });
        if (cache) context.waitUntil(cache.put(key, response.clone()).catch(() => {}));
        return reply(response, "live");
    } catch (error) {
        console.warn("GitHub contribution refresh failed:", error.message);
        if (cached) return reply(cached, "stale");
        return Response.json({ error: "Calendar temporarily unavailable" }, {
            status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60" }
        });
    }
}

export default {
    fetch(request, env, context) {
        if (new URL(request.url).pathname !== apiPath) return env.ASSETS.fetch(request);
        return serveContributions(request, context, { cache: globalThis.caches?.default });
    }
};
