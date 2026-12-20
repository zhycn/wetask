"use client";

import { useEffect, useMemo } from "react";
import { useSyncExternalStore } from "react";
import {
  addLocalTaskToStore,
  clearLocalTasksArchive,
  getLocalTasksServerSnapshot,
  getLocalTasksSnapshot,
  removeLocalTaskFromStore,
  subscribeLocalTasks,
  syncLocalTasks,
  updateLocalTaskInStore,
} from "@/lib/local-tasks-store";
import { buildLocalTaskCatalog } from "@/lib/local-task-catalog";
import { todayKey } from "@/lib/date";

export function useLocalTasks(today: string) {
  const state = useSyncExternalStore(
    subscribeLocalTasks,
    getLocalTasksSnapshot,
    getLocalTasksServerSnapshot,
  );

  useEffect(() => {
    if (today) syncLocalTasks(today);
  }, [today]);

  const catalog = useMemo(() => buildLocalTaskCatalog(state, today || todayKey()), [state, today]);

  return {
    state,
    ...catalog,
    addTask: (
      kind: Parameters<typeof addLocalTaskToStore>[0],
      draft: Parameters<typeof addLocalTaskToStore>[1],
    ) => addLocalTaskToStore(kind, draft, today || todayKey()),
    updateTask: (
      kind: Parameters<typeof updateLocalTaskInStore>[0],
      taskId: string,
      draft: Parameters<typeof updateLocalTaskInStore>[2],
    ) => updateLocalTaskInStore(kind, taskId, draft, today || todayKey()),
    removeTask: (kind: Parameters<typeof removeLocalTaskFromStore>[0], taskId: string) =>
      removeLocalTaskFromStore(kind, taskId, today || todayKey()),
    clearArchive: clearLocalTasksArchive,
  };
}
