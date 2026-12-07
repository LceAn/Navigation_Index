import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// Inject public JWT verifier metadata into an archived deployment, never into the source checkout.
const [directory] = process.argv.slice(2);
const issuer = process.env.MAINTENANCE_ACCESS_ISSUER;
const audience = process.env.MAINTENANCE_ACCESS_AUDIENCE;
if (!directory || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer ?? "") ||
    !/^[a-f0-9]{64}$/i.test(audience ?? "")) throw new Error("Provide the actual Access issuer, audience and an archived deploy directory.");
const file = resolve(directory, "_worker.js");
const rootFile = new URL("../projects/_worker.js", import.meta.url);
if (file === decodeURIComponent(rootFile.pathname)) throw new Error("Do not run this command against the source checkout.");
const js = await readFile(file, "utf8");
if (!js.includes("__MAINTENANCE_ACCESS_ISSUER__") || !js.includes("__MAINTENANCE_ACCESS_AUDIENCE__")) throw new Error("Deployment placeholders missing.");
await writeFile(file, js.replace("__MAINTENANCE_ACCESS_ISSUER__", issuer).replace("__MAINTENANCE_ACCESS_AUDIENCE__", audience));
