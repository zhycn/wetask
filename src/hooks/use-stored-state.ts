"use client";

import { useEffect, useState } from "react";

/**
 * 把对象状态持久化到 localStorage。
 * 首次渲染始终用默认值（避免 SSR 与客户端不一致），挂载后再合并已存的值。
 */
export function useStoredState<T extends object>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  useEffect(() => {
    let next = fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<T> | null;
        if (parsed && typeof parsed === "object") {
          next = { ...fallback, ...parsed };
        }
      }
    } catch {
      /* 忽略损坏的数据 */
    }
    // 首次挂载时把持久化的筛选条件合并进来：这是与外部存储同步的合法用法
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(next);
    setLoadedKey(key);
    // 只在 key 变化时读取，fallback 视为稳定常量
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (loadedKey !== key) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* 隐私模式忽略 */
    }
  }, [key, value, loadedKey]);

  return [value, setValue, loadedKey === key] as const;
}
