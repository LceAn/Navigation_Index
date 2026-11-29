import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const owner = "LceAn";
const dayMs = 86_400_000;
// The profile README and security experiments are outside this project catalogue.
const excluded = new Set(["lcean", "solve-ai-ctf"]);
const headers = { "User-Agent": "LceAn project gallery snapshot" };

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
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || !/^[0-4]$/.test(shade ?? "") || !Number.isSafeInteger(count) || dates.has(date)) {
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

async function get(url, accept) {
    const response = await fetch(url, { headers: { ...headers, Accept: accept }, signal: AbortSignal.timeout(15_000) });
    if (!response.ok) throw new Error(`GitHub data request returned HTTP ${response.status}`);
    return response;
}

async function repos() {
    const rows = [];
    for (let page = 1; page <= 30; page++) {
        const url = `https://api.github.com/users/${owner}/repos?type=owner&per_page=100&sort=pushed&page=${page}`;
        const response = await get(url, "application/vnd.github+json");
        const batch = await response.json();
        if (!Array.isArray(batch)) throw new Error("Unexpected repository listing");
        rows.push(...batch);
        if (!response.headers.get("link")?.includes('rel="next"')) break;
        if (page === 30) throw new Error("Project listing hit pagination limit");
    }
    return rows.filter(repo => repo.private === false && repo.visibility === "public"
        && repo.owner?.login?.toLowerCase() === owner.toLowerCase()
        && /^[\w.-]+$/.test(repo.name) && !excluded.has(repo.name.toLowerCase()))
        .map(({ name, language, pushed_at, fork, archived }) => ({
            name, language, pushed: pushed_at?.slice(0, 10) ?? null, fork, archived
        }));
}

async function main() {
    const [response, repositories] = await Promise.all([
        get(`https://github.com/users/${owner}/contributions`, "text/html"),
        repos()
    ]);
    const days = parseContributions(await response.text());
    const generated = new Date().toISOString();
    if (days.length < 360 || days.length > 372 || Date.parse(generated) - Date.parse(days.at(-1)[0]) > 4 * dayMs) {
        throw new Error("GitHub public calendar is incomplete or too old; keeping the previous snapshot");
    }
    if (!repositories.length) throw new Error("No public project repositories found; keeping the previous snapshot");
    const file = new URL("../projects/activity/github.json", import.meta.url);
    const snapshot = { generated, owner, days, repositories };
    await writeFile(file, JSON.stringify(snapshot) + "\n");
    console.log(`Snapshot: ${repositories.length} public repositories, ${days.length} days, ${days.reduce((total, [, n]) => total + n, 0)} contributions`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    await main();
}
