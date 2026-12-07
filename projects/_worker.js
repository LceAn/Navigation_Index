const source = "https://github.com/users/LceAn/contributions";
const apiPath = "/api/contributions";
const dayMs = 86_400_000;
const freshnessMs = 30_000;
// Replaced with the public Access issuer and audience in the Pages deployment artifact.
const maintenanceIssuer = "__MAINTENANCE_ACCESS_ISSUER__";
const maintenanceAudience = "__MAINTENANCE_ACCESS_AUDIENCE__";
const maintenancePath = "/maintenance";
const repositoryPath = "/maintenance/api/repositories";
const owner = "LceAn";
const publicCacheMs = 10 * 60_000;
let signingKeys;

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

export async function fetchPublicRepositories(fetcher = fetch) {
    const rows = [];
    for (let page = 1; page <= 10; page++) {
        const url = `https://api.github.com/users/${owner}/repos?type=owner&per_page=100&sort=pushed&page=${page}`;
        const response = await fetcher(url, {
            redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(8_000),
            headers: { Accept: "application/vnd.github+json", "User-Agent": "LceAn maintenance desk" }
        });
        if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
        const entries = await response.json();
        if (!Array.isArray(entries)) throw new Error("Invalid public repository data");
        for (const row of entries) {
            if (row.private !== false || row.visibility !== "public" || row.owner?.login?.toLowerCase() !== owner.toLowerCase()
                || !Number.isSafeInteger(row.id) || row.id <= 0 || !/^[\w.-]{1,100}$/.test(row.name)
                || row.name.toLowerCase() === owner.toLowerCase()) continue;
            rows.push({
                id: row.id, name: row.name, private: false,
                pushedAt: typeof row.pushed_at === "string" && Number.isFinite(Date.parse(row.pushed_at)) ? row.pushed_at : null,
                archived: row.archived === true, disabled: row.disabled === true, fork: row.fork === true,
                openWork: Number.isSafeInteger(row.open_issues_count) && row.open_issues_count >= 0 ? row.open_issues_count : null
            });
        }
        if (!response.headers.get("Link")?.includes('rel="next"')) {
            return { updatedAt: new Date().toISOString(), repositories: [...new Map(rows.map(row => [row.id, row])).values()] };
        }
    }
    throw new Error("Public repository result exceeds the fetch limit");
}

const unpack = segment => Uint8Array.from(atob(segment.replace(/-/g, "+").replace(/_/g, "/")), ch => ch.charCodeAt(0));

export async function verifyMaintenanceJWT(assertion, settings, lookupKey, now = Math.floor(Date.now() / 1000)) {
    if (!assertion || assertion.length > 8192 || !settings.issuer.startsWith("https://") || !settings.audience) return false;
    try {
        const parts = assertion.split(".");
        if (parts.length !== 3 || !parts.every(part => /^[A-Za-z0-9_-]+$/.test(part))) return false;
        const decode = value => JSON.parse(new TextDecoder().decode(unpack(value)));
        const header = decode(parts[0]);
        const claims = decode(parts[1]);
        if (header.alg !== "RS256" || typeof header.kid !== "string" || !/^[\w-]{1,128}$/.test(header.kid)
            || claims.iss !== settings.issuer || claims.type !== "app" || typeof claims.sub !== "string" || !claims.sub
            || !Array.isArray(claims.aud) || !claims.aud.includes(settings.audience)
            || typeof claims.exp !== "number" || claims.exp <= now
            || (claims.nbf != null && (typeof claims.nbf !== "number" || claims.nbf > now + 30))) return false;
        const jwk = await lookupKey(header.kid);
        if (!jwk || jwk.kty !== "RSA") return false;
        const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
        return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, unpack(parts[2]), new TextEncoder().encode(parts.slice(0, 2).join(".")));
    } catch { return false; }
}

async function lookupMaintenanceKey(id) {
    if (!signingKeys || signingKeys.expires < Date.now()) {
        const response = await fetch(`${maintenanceIssuer}/cdn-cgi/access/certs`, { redirect: "manual", signal: AbortSignal.timeout(5_000) });
        if (!response.ok) return null;
        const { keys } = await response.json();
        if (!Array.isArray(keys)) return null;
        signingKeys = { keys, expires: Date.now() + 5 * 60_000 };
    }
    return signingKeys.keys.find(key => key.kid === id);
}

async function publicRepoResponse(request, context, cache) {
    const key = new Request(new URL(repositoryPath, request.url));
    const cached = cache ? await cache.match(key).catch(() => null) : null;
    const age = cached ? Date.now() - Date.parse(cached.headers.get("Last-Modified") ?? "") : Infinity;
    const reply = (response, state) => new Response(request.method === "HEAD" ? null : response.body, {
        headers: { "Content-Type": "application/json; charset=utf-8", "X-Maintenance-Status": state }
    });
    if (age >= 0 && age < publicCacheMs) return reply(cached, "live");
    try {
        const data = await fetchPublicRepositories();
        const response = Response.json(data, {
            headers: { "Cache-Control": "public, max-age=86400", "Last-Modified": new Date(data.updatedAt).toUTCString() }
        });
        if (cache) context.waitUntil(cache.put(key, response.clone()).catch(() => {}));
        return reply(response, "live");
    } catch {
        if (cached) return reply(cached, "stale");
        return Response.json({ error: "Repository snapshot unavailable" }, { status: 503 });
    }
}

async function serveMaintenance(request, env, context) {
    const url = new URL(request.url);
    const policy = { issuer: maintenanceIssuer, audience: maintenanceAudience };
    const authorized = url.hostname === "projects.lcean.com" &&
        await verifyMaintenanceJWT(request.headers.get("Cf-Access-Jwt-Assertion"), policy, lookupMaintenanceKey);
    let response;
    if (!authorized) response = new Response("Owner sign-in required", { status: 403 });
    else if (!["GET", "HEAD"].includes(request.method)) {
        response = new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    } else if (url.pathname === repositoryPath) {
        response = await publicRepoResponse(request, context, globalThis.caches?.default);
    } else if (url.pathname === "/maintenance/api/session") {
        response = new Response(null, { status: 204 });
    } else {
        response = await env.ASSETS.fetch(request);
    }
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "private, no-store");
    headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.set("Referrer-Policy", "no-referrer");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Content-Security-Policy", "default-src 'none'; base-uri 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self' https://api.github.com; form-action 'none'; frame-ancestors 'none'; object-src 'none'");
    return new Response(response.body, { status: response.status, headers });
}

export default {
    fetch(request, env, context) {
        const { pathname } = new URL(request.url);
        if (pathname === apiPath) return serveContributions(request, context, { cache: globalThis.caches?.default });
        if (pathname === maintenancePath || pathname.startsWith(maintenancePath + "/")) return serveMaintenance(request, env, context);
        return env.ASSETS.fetch(request);
    }
};
