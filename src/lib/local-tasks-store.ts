"use client";

import { todayKey } from "./date";
import {
  addLocalTask,
  clearLocalArchive,
  emptyLocalTasks,
  hasTaskCompletion,
  loadLocalTasks,
  localTasksKeyFor,
  mergeImportedLocalTasks,
  normalizeLocalTasks,
  parseLocalTasks,
  removeLocalTask,
  saveLocalTasks,
  updateLocalTask,
  type LocalTaskDraft,
  type LocalTaskKind,
  type LocalTaskState,
} from "./local-tasks";
import type { ProgressState } from "./progress";
import { currentWorkspaceId, getProgressSnapshot } from "./progress-store";

const SERVER_SNAPSHOT = emptyLocalTasks();
let workspaceId = "";
let snapshot: LocalTaskState | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function sync(today: string = todayKey()): LocalTaskState {
  const id = currentWorkspaceId();
  if (!snapshot || workspaceId !== id) {
    workspaceId = id;
    snapshot = loadLocalTasks(id);
  }
  const next = normalizeLocalTasks(snapshot, today, getProgressSnapshot());
  if (next !== snapshot) {
    snapshot = next;
    saveLocalTasks(id, next);
  }
  return snapshot;
}

export function getLocalTasksSnapshot(): LocalTaskState {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  return sync();
}

export function getLocalTasksServerSnapshot(): LocalTaskState {
  return SERVER_SNAPSHOT;
}

export function subscribeLocalTasks(listener: () => void): () => void {
  listeners.add(listener);
  sync();
  const onStorage = (event: StorageEvent) => {
    if (event.key !== localTasksKeyFor(workspaceId)) return;
    snapshot = loadLocalTasks(workspaceId);
    sync();
    emit();
  };
  const onWorkspaceChanged = () => {
    snapshot = null;
    sync();
    emit();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("wetask:workspace-changed", onWorkspaceChanged);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("wetask:workspace-changed", onWorkspaceChanged);
  };
}

function commit(today: string, build: (current: LocalTaskState) => LocalTaskState | null): boolean {
  const id = currentWorkspaceId();
  const current = sync(today);
  const next = build(current);
  if (!next || next === current || !saveLocalTasks(id, next)) return false;
  snapshot = next;
  workspaceId = id;
  emit();
  return true;
}

export function addLocalTaskToStore(
  kind: LocalTaskKind,
  draft: LocalTaskDraft,
  today: string,
): boolean {
  return commit(today, (current) => addLocalTask(current, kind, draft, today).state);
}

export function updateLocalTaskInStore(
  kind: LocalTaskKind,
  taskId: string,
  draft: LocalTaskDraft,
  today: string,
): boolean {
  const completed = hasTaskCompletion(getProgressSnapshot(), taskId);
  return commit(today, (current) =>
    updateLocalTask(current, kind, taskId, draft, today, kind === "custom" && completed),
  );
}

export function removeLocalTaskFromStore(
  kind: LocalTaskKind,
  taskId: string,
  today: string,
): boolean {
  const completed = hasTaskCompletion(getProgressSnapshot(), taskId);
  return commit(today, (current) => removeLocalTask(current, kind, taskId, today, completed));
}

export function clearLocalTasksArchive(): boolean {
  return commit(todayKey(), (current) => clearLocalArchive(current));
}

export function mergeLocalTasksFromBackup(
  raw: unknown,
  incomingProgress: ProgressState,
  today: string,
): boolean {
  const incoming = parseLocalTasks(raw);
  return commit(today, (current) =>
    mergeImportedLocalTasks(current, incoming, incomingProgress, today),
  );
}

export function syncLocalTasks(today: string): void {
  if (typeof window === "undefined") return;
  const previous = snapshot;
  const next = sync(today);
  if (previous !== next) emit();
}
