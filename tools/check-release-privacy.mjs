import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const root = new URL("../", import.meta.url);
const rootPath = root.pathname.replace(/^\/(?:([A-Za-z]):)/, "$1:");
const scanRoots = [
  join(rootPath, "dist", "client"),
  join(rootPath, "dist", "server"),
  join(rootPath, "public", "data"),
];
const textExtensions = new Set([".css", ".html", ".js", ".json", ".map", ".txt", ".xml"]);
const forbidden = [
  ["Windows user path", /[A-Za-z]:[\\/]Users[\\/]/i],
  ["encoded Windows user path", /[A-Za-z]%3A(?:%5C|%2F)Users(?:%5C|%2F)/i],
  ["Unix home path", /\/(?:Users|home)\/faith\//i],
  ["email address", /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i],
  ["OpenAI-style secret", /\bsk-[A-Za-z0-9_-]{16,}\b/],
  ["private key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["authorization value", /authorization["'\s:=]+(?:bearer|basic)\s+[A-Za-z0-9._~+\/-]{12,}/i],
  ["internal Sites project identifier", /\bappgprj_[a-f0-9]{16,}\b/i],
];

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesUnder(path));
    else if (entry.isFile() && textExtensions.has(extname(entry.name).toLowerCase())) files.push(path);
  }
  return files;
}

const findings = [];
for (const directory of scanRoots) {
  for (const path of await filesUnder(directory)) {
    const text = await readFile(path, "utf8");
    for (const [label, pattern] of forbidden) {
      if (pattern.test(text)) findings.push({ file: relative(rootPath, path), label });
    }
  }
}

if (findings.length) {
  throw new Error(`Public release privacy scan failed:\n${findings.map((item) => `- ${item.file}: ${item.label}`).join("\n")}`);
}

console.log(JSON.stringify({ passed: true, scannedRoots: scanRoots.map((path) => relative(rootPath, path)) }, null, 2));
