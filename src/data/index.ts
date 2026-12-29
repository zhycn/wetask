import { create } from "./create";
import { family } from "./family";
import { fitness } from "./fitness";
import { focus } from "./focus";
import { life } from "./life";
import { study } from "./study";
import type { MicroTask, TaskList } from "./types";

/**
 * 任务池汇总。新增或调整内容时，同步更新 tests/data.test.ts 和 README 中的领域、任务数量与 id 约定。
 * 内容面向二年级（约 7–8 岁）：每条都要是能坐下就做、做完能看见的小事，而不是「按时睡觉」这类持续状态。
 */
export const taskLists: TaskList[] = [study, fitness, life, focus, create, family];
export const BUILTIN_LIST_IDS = taskLists.map((list) => list.id);

export type IndexedTask = MicroTask & {
  listId: string;
  listName: string;
  color: string;
};

export const allTasks: IndexedTask[] = taskLists.flatMap((list) =>
  list.tasks.map((task) => ({
    ...task,
    listId: list.id,
    listName: list.name,
    color: list.color,
  })),
);

export const taskIndex: Record<string, IndexedTask> = Object.fromEntries(
  allTasks.map((task) => [task.id, task]),
);

export const listIndex: Record<string, TaskList> = Object.fromEntries(
  taskLists.map((list) => [list.id, list]),
);

export const totalTaskCount = allTasks.length;

export type { MicroTask, TaskList };
