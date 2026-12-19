#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = fileURLToPath(new URL("../out/", import.meta.url));
const SW_PATH = join(OUT_DIR, "sw.js");
const START = "// __WETASK_PRECACHE_START__";
const END = "// __WETASK_PRECACHE_END__";
const IGNORED = new Set(["sw.js", ".nojekyll"]);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

const files = (await walk(OUT_DIR))
  .map((file) => ({
    file,
    rel: relative(OUT_DIR, file).split(sep).join("/"),
  }))
  .filter(({ rel }) => !IGNORED.has(rel))
  .sort((a, b) => a.rel.localeCompare(b.rel));

const hash = createHash("sha256");
for (const { file, rel } of files) {
  hash.update(rel);
  hash.update("\0");
  hash.update(await readFile(file));
}
const buildId = hash.digest("hex").slice(0, 12);

const precache = files.map(({ rel }) =>
  rel === "index.html" ? "./" : `./${rel.split("/").map(encodeURIComponent).join("/")}`,
);

const template = await readFile(SW_PATH, "utf8");
const start = template.indexOf(START);
const end = template.indexOf(END, start);
if (start === -1 || end === -1) {
  throw new Error("out/sw.js 缺少预缓存注入标记，请确认 public/sw.js 模板完整");
}

const block = [
  START,
  `const BUILD_ID = ${JSON.stringify(buildId)};`,
  `const PRECACHE = ${JSON.stringify(precache, null, 2)};`,
  END,
].join("\n");

await writeFile(SW_PATH, template.slice(0, start) + block + template.slice(end + END.length));
console.log(`sw.js：${precache.length} 个预缓存资源，build ${buildId}`);
