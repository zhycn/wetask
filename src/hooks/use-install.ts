"use client";

import { useCallback, useSyncExternalStore } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferred: InstallPromptEvent | null = null;
let listening = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function listen() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event as InstallPromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    emit();
  });
}

function subscribe(listener: () => void) {
  listen();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 浏览器是否允许「安装到桌面」。 */
export function useInstall() {
  const canInstall = useSyncExternalStore(
    subscribe,
    () => Boolean(deferred),
    () => false,
  );

  const install = useCallback(async () => {
    const prompt = deferred;
    if (!prompt) return false;
    deferred = null;
    emit();
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      return choice.outcome === "accepted";
    } catch {
      return false;
    }
  }, []);

  return { canInstall, install };
}
