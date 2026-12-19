#!/usr/bin/env node
/**
 * 本地预览 `out/` 的极简静态服务器（无依赖）。
 *
 * `next start` 不能用于静态导出，而 `python -m http.server` 不会把 `/foo/`
 * 映射到 `/foo/index.html`，所以这里补上：目录索引、404.html 兜底、正确的 MIME。
 *
 * 用法：npm run start [-- --port 3000]
 */
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../out", import.meta.url));
const ROOT_INDEX = join(ROOT, "index.html");
const SW_PATH = join(ROOT, "sw.js");
const HOST = "127.0.0.1";
const DEFAULT_PORT = 3000;
const TEXT_TYPE = "text/plain; charset=utf-8";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".ico": "image/x-icon",
};

function parsePort(args) {
  const index = args.indexOf("--port");
  if (index === -1) return DEFAULT_PORT;
  const raw = args[index + 1];
  const port = Number(raw);
  if (raw === undefined || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`无效端口：${raw ?? "(缺少端口号)"}`);
  }
  return port;
}

function decodePath(urlPath) {
  try {
    return decodeURIComponent((urlPath || "/").split("?")[0]);
  } catch {
    return null;
  }
}

async function resolveFile(pathname) {
  const clean = normalize(pathname);
  if (clean === ".." || clean.includes(`..${sep}`)) return null;

  const base = resolve(ROOT, `.${clean}`);
  if (base !== ROOT && !base.startsWith(`${ROOT}${sep}`)) return null;

  const candidates = clean.endsWith("/")
    ? [join(base, "index.html")]
    : [base, `${base}.html`, join(base, "index.html")];
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return { path: candidate, size: info.size };
    } catch {
      /* 继续尝试下一个候选 */
    }
  }
  return null;
}

function cacheControlFor(file) {
  if (file.endsWith(".html")) return "no-cache";
  if (file === SW_PATH) return "no-store";
  return "public, max-age=600";
}

function pipeFile(request, response, file, status, cacheControl) {
  response.writeHead(status, {
    "content-type": MIME[extname(file.path)] || "application/octet-stream",
    "content-length": file.size,
    "cache-control": cacheControl,
  });
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  const stream = createReadStream(file.path);
  stream.on("error", () => response.destroy());
  stream.pipe(response);
}

async function sendNotFound(request, response) {
  const notFound = join(ROOT, "404.html");
  try {
    const info = await stat(notFound);
    if (info.isFile()) {
      pipeFile(request, response, { path: notFound, size: info.size }, 404, "no-cache");
      return;
    }
  } catch {
    /* 没有 404.html 就退回纯文本 */
  }

  const body = "Not Found";
  response.writeHead(404, {
    "content-type": TEXT_TYPE,
    "content-length": body.length,
    "cache-control": "no-store",
  });
  response.end(request.method === "HEAD" ? undefined : body);
}

async function handleRequest(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response
      .writeHead(405, { allow: "GET, HEAD", "content-type": TEXT_TYPE })
      .end("Method Not Allowed");
    return;
  }

  const pathname = decodePath(request.url || "/");
  if (pathname === null) {
    response.writeHead(400, { "content-type": TEXT_TYPE }).end("Bad Request");
    return;
  }

  const file = await resolveFile(pathname);
  if (!file) {
    await sendNotFound(request, response);
    return;
  }

  pipeFile(request, response, file, 200, cacheControlFor(file.path));
}

let port;
try {
  port = parsePort(process.argv.slice(2));
  await stat(ROOT_INDEX);
} catch (error) {
  if (error.code === "ENOENT") {
    console.error("找不到 out/index.html，请先运行 npm run build");
  } else {
    console.error(error.message);
  }
  process.exit(1);
}

const server = createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error(error);
    if (response.headersSent) response.destroy();
    else response.writeHead(500, { "content-type": TEXT_TYPE }).end("Internal Server Error");
  });
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") console.error(`端口 ${port} 已被占用`);
  else console.error(error);
  process.exit(1);
});

server.listen(port, HOST, () => {
  console.log(`\n  WeTask 静态预览（out/）\n  → http://${HOST}:${port}/\n`);
});
