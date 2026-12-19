/**
 * 站点地址的唯一来源。
 *
 * `NEXT_PUBLIC_SITE_URL` 在构建期注入：
 * - GitHub Actions 注入 Actions 算出的 Pages 地址（形如 `https://<user>.github.io/<repo>`）
 * - 本地与其它平台不设置，回落到默认的正式域名
 *
 * 子路径由这个地址推导，因此换域名、换仓库都不需要改代码。
 */
const RAW_SITE_URL = process.env["NEXT_PUBLIC_SITE_URL"] || "https://wetask.cc";

const parsed = new URL(RAW_SITE_URL);
/** 子路径，不带结尾斜杠：`""` 或 `"/wetask"`。 */
const rawPath = parsed.pathname.replace(/\/+$/, "");

/** 站点根地址，含子路径、不含结尾斜杠，例如 `https://zhycn.github.io/wetask`。 */
export const SITE_URL = `${parsed.origin}${rawPath}`;
/** 协议 + 域名，例如 `https://zhycn.github.io`。 */
export const SITE_ORIGIN = parsed.origin;
/** 域名（含端口），用于 robots 的 Host 指令。 */
export const SITE_HOST = parsed.host;
/** 部署子路径，`""` 表示部署在域名根目录；拼绝对路径时始终以它开头。 */
export const BASE_PATH = rawPath;
/** 展示用的站点标识，例如 `zhycn.github.io/wetask`。 */
export const SITE_LABEL = `${parsed.host}${rawPath}`;
