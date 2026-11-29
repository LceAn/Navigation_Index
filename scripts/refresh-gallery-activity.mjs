import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { fetchPublicContributions } from "../projects/_worker.js";

const owner = "LceAn";
// The profile README and security experiments are outside this project catalogue.
const excluded = new Set(["lcean", "solve-ai-ctf"]);
const headers = { "User-Agent": "LceAn project gallery snapshot" };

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
    const [{ days, updatedAt: generated }, repositories] = await Promise.all([fetchPublicContributions(), repos()]);
    if (!repositories.length) throw new Error("No public project repositories found; keeping the previous snapshot");
    const file = new URL("../projects/activity/github.json", import.meta.url);
    const snapshot = { generated, owner, days, repositories };
    await writeFile(file, JSON.stringify(snapshot) + "\n");
    console.log(`Snapshot: ${repositories.length} public repositories, ${days.length} days, ${days.reduce((total, [, n]) => total + n, 0)} contributions`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    await main();
}
