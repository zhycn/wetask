import type { ProgressState } from "./progress";
import type { TaskList } from "@/data/types";

export type LocalTaskKind = "custom" | "temp";

export type LocalTask = {
  id: string;
  title: string;
  estMin: number;
  hint?: string;
  createdAt: number;
};

export type ArchivedLocalTask = LocalTask & {
  listId: LocalTaskKind;
  archivedAt: string;
  reason: "deleted" | "expired";
};

export type LocalTaskState = {
  version: 1;
  custom: LocalTask[];
  temporary: {
    date: string;
    tasks: LocalTask[];
  };
  archive: ArchivedLocalTask[];
};

export type LocalTaskDraft = {
  title: string;
  estMin: number;
  hint?: string;
};

export type DraftResult =
  | { ok: true; value: { title: string; estMin: number; hint?: string } }
  | { ok: false; message: string };

export const MAX_CUSTOM_TASKS = 100;
export const MAX_TEMP_TASKS = 50;
export const MAX_TITLE_LENGTH = 30;
export const MAX_HINT_LENGTH = 60;
export const MIN_MINUTES = 1;
export const MAX_MINUTES = 120;

export const CUSTOM_LIST_META: Omit<TaskList, "tasks"> = {
  id: "custom",
  name: "自定义",
  short: "自",
  icon: "🧩",
  color: "#0EA5E9",
  blurb: "你自己添加的本地任务，只保存在当前浏览器",
};

export const TEMP_LIST_META: Omit<TaskList, "tasks"> = {
  id: "temp",
  name: "临时",
  short: "临",
  icon: "📌",
  color: "#64748B",
  blurb: "只在今天出现的临时事项，过期后已完成记录自动归档",
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function localTasksKeyFor(workspaceId: string): string {
  return `wetask.local-tasks.v1:${workspaceId}`;
}

export function emptyLocalTasks(): LocalTaskState {
  return { version: 1, custom: [], temporary: { date: "", tasks: [] }, archive: [] };
}

export function isLocalTaskKind(value: unknown): value is LocalTaskKind {
  return value === "custom" || value === "temp";
}

export function listMetaFor(kind: LocalTaskKind): Omit<TaskList, "tasks"> {
  return kind === "custom" ? CUSTOM_LIST_META : TEMP_LIST_META;
}

function validMinutes(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= MIN_MINUTES &&
    value <= MAX_MINUTES
  );
}

export function validateTaskDraft(draft: LocalTaskDraft): DraftResult {
  const title = typeof draft.title === "string" ? draft.title.trim() : "";
  if (!title) return { ok: false, message: "请输入任务名称" };
  if (title.length > MAX_TITLE_LENGTH) {
    return { ok: false, message: `任务名称最多 ${MAX_TITLE_LENGTH} 个字` };
  }
  if (!validMinutes(draft.estMin)) {
    return { ok: false, message: `预计耗时需为 ${MIN_MINUTES}–${MAX_MINUTES} 分钟的整数` };
  }
  const hint = typeof draft.hint === "string" ? draft.hint.trim() : "";
  if (hint.length > MAX_HINT_LENGTH) {
    return { ok: false, message: `提示最多 ${MAX_HINT_LENGTH} 个字` };
  }
  return {
    ok: true,
    value: { title, estMin: draft.estMin, ...(hint ? { hint } : {}) },
  };
}

function parseTask(raw: unknown, kind: LocalTaskKind): LocalTask | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  const prefix = `${kind}-`;
  const id = value["id"];
  const rawTitle = value["title"];
  const estMin = value["estMin"];
  const rawHintValue = value["hint"];
  const rawCreatedAt = value["createdAt"];
  if (typeof id !== "string" || !id.startsWith(prefix)) return null;
  if (typeof rawTitle !== "string") return null;
  const title = rawTitle.trim().slice(0, MAX_TITLE_LENGTH);
  if (!title || !validMinutes(estMin)) return null;
  const rawHint =
    typeof rawHintValue === "string" ? rawHintValue.trim().slice(0, MAX_HINT_LENGTH) : "";
  const createdAt =
    typeof rawCreatedAt === "number" && Number.isFinite(rawCreatedAt) ? rawCreatedAt : 0;
  return {
    id,
    title,
    estMin,
    ...(rawHint ? { hint: rawHint } : {}),
    createdAt,
  };
}

function uniqueTasks(raw: unknown, kind: LocalTaskKind): LocalTask[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const tasks: LocalTask[] = [];
  for (const item of raw) {
    const task = parseTask(item, kind);
    if (!task || seen.has(task.id)) continue;
    seen.add(task.id);
    tasks.push(task);
  }
  return tasks;
}

export function parseLocalTasks(raw: unknown): LocalTaskState {
  const empty = emptyLocalTasks();
  if (!raw || typeof raw !== "object") return empty;
  const value = raw as Record<string, unknown>;
  const custom = uniqueTasks(value["custom"], "custom").slice(0, MAX_CUSTOM_TASKS);

  let tempDate = "";
  let tempTasks: LocalTask[] = [];
  if (value["temporary"] && typeof value["temporary"] === "object") {
    const temp = value["temporary"] as Record<string, unknown>;
    const date = temp["date"];
    if (typeof date === "string" && DATE_RE.test(date)) tempDate = date;
    if (tempDate) tempTasks = uniqueTasks(temp["tasks"], "temp").slice(0, MAX_TEMP_TASKS);
  }

  const seen = new Set([...custom.map((task) => task.id), ...tempTasks.map((task) => task.id)]);
  const archive: ArchivedLocalTask[] = [];
  if (Array.isArray(value["archive"])) {
    for (const item of value["archive"]) {
      if (!item || typeof item !== "object") continue;
      const rawItem = item as Record<string, unknown>;
      const listId = rawItem["listId"];
      const reason = rawItem["reason"];
      const archivedAt = rawItem["archivedAt"];
      if (!isLocalTaskKind(listId)) continue;
      if (reason !== "deleted" && reason !== "expired") continue;
      if (typeof archivedAt !== "string" || !DATE_RE.test(archivedAt)) continue;
      const task = parseTask(rawItem, listId);
      if (!task || seen.has(task.id)) continue;
      seen.add(task.id);
      archive.push({
        ...task,
        listId,
        archivedAt,
        reason,
      });
    }
  }

  return { version: 1, custom, temporary: { date: tempDate, tasks: tempTasks }, archive };
}

export function loadLocalTasks(workspaceId: string): LocalTaskState {
  if (typeof window === "undefined") return emptyLocalTasks();
  try {
    const raw = window.localStorage.getItem(localTasksKeyFor(workspaceId));
    if (!raw) return emptyLocalTasks();
    return parseLocalTasks(JSON.parse(raw));
  } catch {
    return emptyLocalTasks();
  }
}

export function saveLocalTasks(workspaceId: string, state: LocalTaskState): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(localTasksKeyFor(workspaceId), JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function hasTaskCompletion(progress: ProgressState, taskId: string): boolean {
  return Object.values(progress.days).some((ids) => ids.includes(taskId));
}

function nextTaskId(kind: LocalTaskKind, date: string, now: number): string {
  const datePart = kind === "temp" ? `${date}-` : "";
  return `${kind}-${datePart}${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function addLocalTask(
  state: LocalTaskState,
  kind: LocalTaskKind,
  draft: LocalTaskDraft,
  today: string,
  now: number = Date.now(),
): { state: LocalTaskState; task: LocalTask } | { state: LocalTaskState; task: null } {
  const checked = validateTaskDraft(draft);
  if (!checked.ok) return { state, task: null };
  if (kind === "custom") {
    if (state.custom.length >= MAX_CUSTOM_TASKS) return { state, task: null };
    const task: LocalTask = {
      id: nextTaskId("custom", today, now),
      ...checked.value,
      createdAt: now,
    };
    return { state: { ...state, custom: [...state.custom, task] }, task };
  }
  const tasks = state.temporary.date === today ? state.temporary.tasks : [];
  if (tasks.length >= MAX_TEMP_TASKS) return { state, task: null };
  const task: LocalTask = {
    id: nextTaskId("temp", today, now),
    ...checked.value,
    createdAt: now,
  };
  return {
    state: { ...state, temporary: { date: today, tasks: [...tasks, task] } },
    task,
  };
}

export function updateLocalTask(
  state: LocalTaskState,
  kind: LocalTaskKind,
  taskId: string,
  draft: LocalTaskDraft,
  today: string,
  durationLocked: boolean,
): LocalTaskState | null {
  const checked = validateTaskDraft(draft);
  if (!checked.ok) return null;
  const tasks = kind === "custom" ? state.custom : state.temporary.tasks;
  if (kind === "temp" && state.temporary.date !== today) return null;
  const target = tasks.find((task) => task.id === taskId);
  if (!target) return null;
  if (kind === "custom" && durationLocked && checked.value.estMin !== target.estMin) return null;
  const updated: LocalTask = {
    id: target.id,
    title: checked.value.title,
    estMin: checked.value.estMin,
    createdAt: target.createdAt,
    ...(checked.value.hint ? { hint: checked.value.hint } : {}),
  };
  if (kind === "custom") {
    return {
      ...state,
      custom: state.custom.map((task) => (task.id === taskId ? updated : task)),
    };
  }
  return {
    ...state,
    temporary: {
      ...state.temporary,
      tasks: state.temporary.tasks.map((task) => (task.id === taskId ? updated : task)),
    },
  };
}

export function removeLocalTask(
  state: LocalTaskState,
  kind: LocalTaskKind,
  taskId: string,
  today: string,
  completed: boolean,
): LocalTaskState | null {
  const tasks = kind === "custom" ? state.custom : state.temporary.tasks;
  if (kind === "temp" && state.temporary.date !== today) return null;
  const target = tasks.find((task) => task.id === taskId);
  if (!target) return null;
  const archive = completed
    ? [
        ...state.archive,
        {
          ...target,
          listId: kind,
          archivedAt: today,
          reason: "deleted" as const,
        },
      ]
    : state.archive;
  if (kind === "custom") {
    return {
      ...state,
      custom: state.custom.filter((task) => task.id !== taskId),
      archive,
    };
  }
  return {
    ...state,
    temporary: {
      ...state.temporary,
      tasks: state.temporary.tasks.filter((task) => task.id !== taskId),
    },
    archive,
  };
}

export function normalizeLocalTasks(
  state: LocalTaskState,
  today: string,
  progress: ProgressState,
): LocalTaskState {
  if (state.temporary.date === today) return state;
  const oldDate = state.temporary.date;
  const completed = new Set(oldDate ? (progress.days[oldDate] ?? []) : []);
  const known = new Set(state.archive.map((task) => task.id));
  const archived = state.temporary.tasks.filter(
    (task) => completed.has(task.id) && !known.has(task.id),
  );
  return {
    ...state,
    temporary: { date: today, tasks: [] },
    archive: [
      ...state.archive,
      ...archived.map((task) => ({
        ...task,
        listId: "temp" as const,
        archivedAt: oldDate || today,
        reason: "expired" as const,
      })),
    ],
  };
}

export function clearLocalArchive(state: LocalTaskState): LocalTaskState {
  return state.archive.length === 0 ? state : { ...state, archive: [] };
}

export function mergeImportedLocalTasks(
  base: LocalTaskState,
  incoming: LocalTaskState,
  incomingProgress: ProgressState,
  today: string,
): LocalTaskState {
  const prepared = normalizeLocalTasks(incoming, today, incomingProgress);
  const archive = [...base.archive];
  const archivedIds = new Set(archive.map((task) => task.id));
  for (const item of prepared.archive) {
    if (archivedIds.has(item.id)) continue;
    archivedIds.add(item.id);
    archive.push(item);
  }

  const custom = [...base.custom];
  const customIds = new Set(custom.map((task) => task.id));
  for (const item of prepared.custom) {
    if (customIds.has(item.id) || archivedIds.has(item.id)) continue;
    if (custom.length >= MAX_CUSTOM_TASKS) break;
    customIds.add(item.id);
    custom.push(item);
  }

  let temporary = base.temporary;
  if (prepared.temporary.date === today) {
    const tasks = base.temporary.date === today ? [...base.temporary.tasks] : [];
    const ids = new Set(tasks.map((task) => task.id));
    for (const item of prepared.temporary.tasks) {
      if (ids.has(item.id) || archivedIds.has(item.id)) continue;
      if (tasks.length >= MAX_TEMP_TASKS) break;
      ids.add(item.id);
      tasks.push(item);
    }
    temporary = { date: today, tasks };
  }

  return { version: 1, custom, temporary, archive };
}
