"use client";

import { useEffect } from "react";

import { BASE_PATH } from "@/lib/site";

/**
 * 只在生产环境注册 Service Worker，避免开发时的热更新被缓存干扰。
 * `scope` 跟着部署子路径走，GitHub Pages 下即 `/wetask/`。
 */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker
        .register(`${BASE_PATH}/sw.js`, {
          scope: `${BASE_PATH}/`,
          updateViaCache: "none",
        })
        .catch(() => {
          /* 注册失败不影响正常使用 */
        });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);

  return null;
}
