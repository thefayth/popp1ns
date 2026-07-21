import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { brotliCompressSync, gzipSync } from "node:zlib";

const root = new URL("../", import.meta.url);
const rootPath = root.pathname.replace(/^\/(?:([A-Za-z]):)/, "$1:");

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesUnder(path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

async function sizeOf(paths) {
  let total = 0;
  for (const path of paths) total += (await stat(path)).size;
  return total;
}

function assertBudget(label, actual, limit) {
  if (actual > limit) {
    throw new Error(`${label} is ${actual.toLocaleString()} bytes; limit is ${limit.toLocaleString()} bytes.`);
  }
  return { label, actual, limit };
}

const clientRoot = join(rootPath, "dist", "client");
const clientFiles = await filesUnder(clientRoot);
const clientJs = clientFiles.filter((path) => path.endsWith(".js"));
const sceneChunks = clientJs.filter((path) => /AtlasScene-[^/\\]+\.js$/.test(path));
const initialJs = clientJs.filter((path) => !sceneChunks.includes(path));
const glbs = clientFiles.filter((path) => path.endsWith(".glb"));
const fallbacks = clientFiles.filter((path) => /assets[/\\]fallbacks[/\\].+\.webp$/.test(path));
const heroAssets = clientFiles.filter((path) => /assets[/\\]hero[/\\].+\.(?:avif|png|webp)$/i.test(path));
const workerEntry = join(rootPath, "dist", "server", "index.js");
const atlasPath = join(rootPath, "public", "data", "atlas-public.json");
const atlasBytes = await readFile(atlasPath);
const sceneBytes = Buffer.concat(await Promise.all(sceneChunks.map((path) => readFile(path))));

const checks = [
  assertBudget("Initial client JavaScript", await sizeOf(initialJs), 400_000),
  assertBudget("Lazy 3D client chunk", await sizeOf(sceneChunks), 1_100_000),
  assertBudget("Lazy 3D client chunk gzip", gzipSync(sceneBytes).byteLength, 300_000),
  assertBudget("Lazy 3D client chunk Brotli", brotliCompressSync(sceneBytes).byteLength, 250_000),
  assertBudget("Worker entry", (await stat(workerEntry)).size, 850_000),
  assertBudget("All GLBs", await sizeOf(glbs), 3_500_000),
  assertBudget("All fallbacks", await sizeOf(fallbacks), 750_000),
  assertBudget("Hero artwork", await sizeOf(heroAssets), 450_000),
  assertBudget("Public graph gzip", gzipSync(atlasBytes).byteLength, 1_000_000),
  assertBudget("Complete dist", await sizeOf(await filesUnder(join(rootPath, "dist"))), 15_000_000),
];

for (const path of fallbacks) {
  checks.push(assertBudget(`Fallback ${relative(clientRoot, path)}`, (await stat(path)).size, 250_000));
}

console.log(JSON.stringify({
  passed: true,
  checks,
  sceneChunks: sceneChunks.map((path) => relative(clientRoot, path)),
}, null, 2));
