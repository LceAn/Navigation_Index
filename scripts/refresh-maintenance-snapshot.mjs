import { writeFile } from "node:fs/promises";
import { fetchPublicRepositories } from "../projects/_worker.js";

const snapshot = await fetchPublicRepositories();
if (!snapshot.repositories.length || snapshot.repositories.some(repo => repo.private !== false)) throw new Error("Invalid public snapshot");
await writeFile(new URL("../projects/maintenance/snapshot.json", import.meta.url), JSON.stringify(snapshot) + "\n");
console.log(`Saved ${snapshot.repositories.length} public repositories`);
