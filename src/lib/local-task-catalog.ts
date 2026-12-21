import { allTasks, taskLists, type IndexedTask } from "@/data";
import type { TaskList } from "@/data/types";
import {
  CUSTOM_LIST_META,
  TEMP_LIST_META,
  type ArchivedLocalTask,
  type LocalTask,
  type LocalTaskKind,
  type LocalTaskState,
} from "./local-tasks";

export type TaskCatalog = {
  activeLists: TaskList[];
  filterLists: TaskList[];
  statsLists: TaskList[];
  catalogTasks: IndexedTask[];
  taskIndex: Record<string, IndexedTask>;
  totalKnown: number;
};

function indexTask(task: LocalTask, kind: LocalTaskKind): IndexedTask {
  const meta = kind === "custom" ? CUSTOM_LIST_META : TEMP_LIST_META;
  return {
    ...task,
    listId: kind,
    listName: meta.name,
    color: meta.color,
  };
}

export function buildLocalTaskCatalog(state: LocalTaskState, today: string): TaskCatalog {
  const tempTasks = state.temporary.date === today ? state.temporary.tasks : [];
  const customTasks = state.custom;
  const customList: TaskList = { ...CUSTOM_LIST_META, tasks: customTasks };
  const tempList: TaskList = { ...TEMP_LIST_META, tasks: tempTasks };
  const activeLists = [...taskLists, customList, tempList];
  const filterLists = [
    ...taskLists,
    ...(customTasks.length > 0 ? [customList] : []),
    ...(tempTasks.length > 0 ? [tempList] : []),
  ];

  const archiveIds = new Set(state.archive.map((task) => task.listId));
  const statsLists = [
    ...taskLists,
    ...(customTasks.length > 0 || archiveIds.has("custom") ? [customList] : []),
    ...(tempTasks.length > 0 || archiveIds.has("temp") ? [tempList] : []),
  ];

  const localActive = [
    ...customTasks.map((task) => indexTask(task, "custom")),
    ...tempTasks.map((task) => indexTask(task, "temp")),
  ];
  const archived = state.archive.map((task: ArchivedLocalTask) => indexTask(task, task.listId));
  const catalogTasks = [...allTasks, ...localActive, ...archived];
  const taskIndex = Object.fromEntries(catalogTasks.map((task) => [task.id, task]));

  return {
    activeLists,
    filterLists,
    statsLists,
    catalogTasks,
    taskIndex,
    totalKnown: catalogTasks.length,
  };
}
