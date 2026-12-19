#!/usr/bin/env node
/**
 * 本地预览 `out/` 的极简静态服务器（无依赖）。
 *
 * `next start` 不能用于静态导出，而 `python -m http.server` 不会把 `/foo/`
 * 映射到 `/foo/index.html`，所以这里补上：目录索引、404.html 兜底、正确的 MIME。
 *
 * 用法：npm run start [-- --port 3000]
 */
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";

const ROOT = resolve(process.cwd(), "out");
const PORT = Number(
  process.argv.includes("--port") ? process.argv[process.argv.indexOf("--port") + 1] : 3000,
);
const HOST = "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".ico": "image/x-icon",
};

async function resolveFile(urlPath) {
  // 去掉查询串与结尾斜杠后逐级尝试：目录索引 → 精确文件 → .html 补全。
  const clean = normalize(decodeURIComponent(urlPath.split("?")[0]));
  if (clean.includes(`..${sep}`) || clean === "..") return null;
  const base = join(ROOT, clean);
  const candidates = clean.endsWith("/")
    ? [join(base, "index.html")]
    : [base, `${base}.html`, join(base, "index.html")];
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return candidate;
    } catch {
      /* 继续尝试下一个候选 */
    }
  }
  return null;
}

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405).end("Method Not Allowed");
    return;
  }

  const file = await resolveFile(request.url || "/");
  if (!file) {
    const notFound = join(ROOT, "404.html");
    try {
      const info = await stat(notFound);
      if (info.isFile()) {
        response.writeHead(404, { "content-type": MIME[".html"] });
        createReadStream(notFound).pipe(response);
        return;
      }
    } catch {
      /* 没有 404.html 就退回纯文本 */
    }
    response.writeHead(404, { "content-type": MIME[".txt"] }).end("Not Found");
    return;
  }

  response.writeHead(200, {
    "content-type": MIME[extname(file)] || "application/octet-stream",
    // 与 GitHub Pages 一致：静态资源可长缓存，HTML 每次校验。
    "cache-control": file.endsWith(".html") ? "no-cache" : "public, max-age=3600",
  });
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  createReadStream(file).pipe(response);
});

server.listen(PORT, HOST, () => {
  console.log(`\n  WeTask 静态预览（out/）\n  → http://${HOST}:${PORT}/\n`);
});
