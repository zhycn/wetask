import assert from "node:assert/strict";
import test from "node:test";
import { emptyProgress, toggleTask, type ProgressState } from "@/lib/progress";
import {
  addLocalTask,
  clearLocalArchive,
  emptyLocalTasks,
  hasTaskCompletion,
  MAX_CUSTOM_TASKS,
  MAX_HINT_LENGTH,
  MAX_MINUTES,
  MAX_TEMP_TASKS,
  MAX_TITLE_LENGTH,
  mergeImportedLocalTasks,
  normalizeLocalTasks,
  parseLocalTasks,
  removeLocalTask,
  updateLocalTask,
  validateTaskDraft,
} from "@/lib/local-tasks";
import { buildLocalTaskCatalog } from "@/lib/local-task-catalog";
import { computeStats } from "@/lib/progress";

const TODAY = "2026-12-20";
const draft = { title: "整理工具箱", estMin: 15, hint: "先分类再收纳" };

function add(state = emptyLocalTasks(), kind: "custom" | "temp" = "custom", now = 1000) {
  return addLocalTask(state, kind, draft, TODAY, now);
}

test("自定义与临时任务校验标题、提示和耗时", () => {
  assert.equal(validateTaskDraft({ title: "  ", estMin: 5 }).ok, false);
  assert.equal(validateTaskDraft({ title: "x".repeat(MAX_TITLE_LENGTH + 1), estMin: 5 }).ok, false);
  assert.equal(validateTaskDraft({ title: "任务", estMin: 0 }).ok, false);
  assert.equal(validateTaskDraft({ title: "任务", estMin: 1.5 }).ok, false);
  assert.equal(validateTaskDraft({ title: "任务", estMin: MAX_MINUTES + 1 }).ok, false);
  assert.equal(
    validateTaskDraft({ title: "任务", estMin: 5, hint: "x".repeat(MAX_HINT_LENGTH + 1) }).ok,
    false,
  );
  const ok = validateTaskDraft({ title: "  整理工具箱  ", estMin: 15, hint: "  先分类  " });
  assert.deepEqual(ok, { ok: true, value: { title: "整理工具箱", estMin: 15, hint: "先分类" } });
});

test("新增本地任务使用独立前缀并保持不可变", () => {
  const empty = emptyLocalTasks();
  const custom = add(empty, "custom", 1000);
  assert.ok(custom.task?.id.startsWith("custom-"));
  assert.equal(empty.custom.length, 0);
  assert.equal(custom.state.custom.length, 1);

  const temp = add(custom.state, "temp", 2000);
  assert.ok(temp.task?.id.startsWith(`temp-${TODAY}-`));
  assert.equal(temp.state.temporary.date, TODAY);
  assert.equal(temp.state.temporary.tasks.length, 1);
});

test("自定义任务达到额度后不再新增，临时任务按当天限额", () => {
  let state = emptyLocalTasks();
  for (let index = 0; index < MAX_CUSTOM_TASKS; index += 1) {
    state = add(state, "custom", 1000 + index).state;
  }
  assert.equal(state.custom.length, MAX_CUSTOM_TASKS);
  assert.equal(add(state, "custom", 5000).task, null);

  let temp = emptyLocalTasks();
  for (let index = 0; index < MAX_TEMP_TASKS; index += 1) {
    temp = add(temp, "temp", 1000 + index).state;
  }
  assert.equal(temp.temporary.tasks.length, MAX_TEMP_TASKS);
  assert.equal(add(temp, "temp", 5000).task, null);
});

test("解析本地任务时清洗坏数据、重复 id 与非法字段", () => {
  const parsed = parseLocalTasks({
    version: 99,
    custom: [
      { id: "custom-a", title: "  整理  ", estMin: 10, createdAt: 123 },
      { id: "custom-a", title: "重复", estMin: 10 },
      { id: "study-99", title: "非法前缀", estMin: 10 },
      { id: "custom-b", title: "超时", estMin: 121 },
    ],
    temporary: {
      date: TODAY,
      tasks: [{ id: "temp-a", title: "临时", estMin: 5, hint: 123 }],
    },
    archive: [
      {
        id: "custom-old",
        title: "旧任务",
        estMin: 20,
        listId: "custom",
        archivedAt: TODAY,
        reason: "deleted",
      },
      {
        id: "custom-old",
        title: "重复归档",
        estMin: 20,
        listId: "custom",
        archivedAt: TODAY,
        reason: "deleted",
      },
      {
        id: "custom-bad",
        title: "坏原因",
        estMin: 20,
        listId: "custom",
        archivedAt: TODAY,
        reason: "x",
      },
    ],
  });
  assert.equal(parsed.version, 1);
  assert.deepEqual(
    parsed.custom.map((task) => task.title),
    ["整理"],
  );
  assert.deepEqual(parsed.temporary.tasks[0], {
    id: "temp-a",
    title: "临时",
    estMin: 5,
    createdAt: 0,
  });
  assert.equal(parsed.archive.length, 1);
  assert.equal(parsed.archive[0]?.id, "custom-old");
  assert.deepEqual(parseLocalTasks(null), emptyLocalTasks());
});

test("已有打卡的自定义任务锁定耗时但可改标题和提示", () => {
  const created = add();
  const id = created.task?.id ?? "";
  const locked = updateLocalTask(
    created.state,
    "custom",
    id,
    { title: "整理工具箱（新）", estMin: 20, hint: "" },
    TODAY,
    true,
  );
  assert.equal(locked, null);
  const renamed = updateLocalTask(
    created.state,
    "custom",
    id,
    { title: "整理工具箱（新）", estMin: 15 },
    TODAY,
    true,
  );
  assert.equal(renamed?.custom[0]?.title, "整理工具箱（新）");
  assert.equal(renamed?.custom[0]?.hint, undefined);
  assert.equal(renamed?.custom[0]?.estMin, 15);
});

test("删除有记录的自定义任务进入归档，无记录时直接删除", () => {
  const created = add();
  const id = created.task?.id ?? "";
  const hard = removeLocalTask(created.state, "custom", id, TODAY, false);
  assert.equal(hard?.custom.length, 0);
  assert.equal(hard?.archive.length, 0);

  const archived = removeLocalTask(created.state, "custom", id, TODAY, true);
  assert.equal(archived?.custom.length, 0);
  assert.equal(archived?.archive[0]?.id, id);
  assert.equal(archived?.archive[0]?.reason, "deleted");
  assert.equal(archived?.archive[0]?.estMin, 15);
  assert.equal(hasTaskCompletion(toggleTask(emptyProgress(), id, TODAY), id), true);
});

test("跨零点时临时任务只归档已完成的，未完成和其他日期直接丢弃", () => {
  const first = add(emptyLocalTasks(), "temp", 1000);
  const second = add(first.state, "temp", 2000);
  const doneId = first.task?.id ?? "";
  const dropId = second.task?.id ?? "";
  const progress: ProgressState = toggleTask(emptyProgress(), doneId, TODAY);
  const next = normalizeLocalTasks(second.state, "2026-12-21", progress);
  assert.equal(next.temporary.date, "2026-12-21");
  assert.equal(next.temporary.tasks.length, 0);
  assert.deepEqual(
    next.archive.map((task) => task.id),
    [doneId],
  );
  assert.equal(next.archive[0]?.listId, "temp");
  assert.equal(next.archive[0]?.reason, "expired");
  assert.equal(
    next.archive.some((task) => task.id === dropId),
    false,
  );
  assert.equal(normalizeLocalTasks(next, "2026-12-21", progress), next);
});

test("临时任务当天可自由编辑与删除，删除已完成项也保历史", () => {
  const created = add(emptyLocalTasks(), "temp");
  const id = created.task?.id ?? "";
  const edited = updateLocalTask(
    created.state,
    "temp",
    id,
    { title: "临时任务改名", estMin: 40 },
    TODAY,
    false,
  );
  assert.equal(edited?.temporary.tasks[0]?.estMin, 40);
  const removed = removeLocalTask(created.state, "temp", id, TODAY, true);
  assert.equal(removed?.temporary.tasks.length, 0);
  assert.equal(removed?.archive[0]?.id, id);
});

test("导入合并按 id 去重，旧日期临时任务不会复活，已完成项会补归档", () => {
  const base = add(emptyLocalTasks(), "custom", 1000);
  const incomingTemp = add(emptyLocalTasks(), "temp", 2000);
  const oldDate = "2026-12-19";
  const oldTempState = {
    ...incomingTemp.state,
    temporary: { date: oldDate, tasks: incomingTemp.state.temporary.tasks },
  };
  const oldId = incomingTemp.task?.id ?? "";
  const incomingProgress = toggleTask(emptyProgress(), oldId, oldDate);
  const incoming = {
    ...oldTempState,
    custom: [...base.state.custom, ...add(emptyLocalTasks(), "custom", 3000).state.custom],
  };
  const merged = mergeImportedLocalTasks(base.state, incoming, incomingProgress, TODAY);
  assert.equal(merged.custom.length, 2);
  assert.deepEqual(merged.temporary, { date: TODAY, tasks: [] });
  assert.deepEqual(
    merged.archive.map((task) => task.id),
    [oldId],
  );

  const sameDay = mergeImportedLocalTasks(
    emptyLocalTasks(),
    incomingTemp.state,
    emptyProgress(),
    TODAY,
  );
  assert.equal(sameDay.temporary.tasks.length, 1);
});

test("清空归档不影响活跃任务", () => {
  const created = add();
  const id = created.task?.id ?? "";
  const archived = removeLocalTask(created.state, "custom", id, TODAY, true);
  assert.ok(archived);
  const withActive = add(archived, "custom", 2000).state;
  const cleared = clearLocalArchive(withActive);
  assert.equal(cleared.archive.length, 0);
  assert.equal(cleared.custom.length, 1);
});

test("运行时目录：活跃列表含常驻空卡，统计含归档，全面发展只认内置领域", () => {
  const created = add(emptyLocalTasks(), "custom", 1000);
  const id = created.task?.id ?? "";
  const archived = removeLocalTask(created.state, "custom", id, TODAY, true);
  assert.ok(archived);
  const catalog = buildLocalTaskCatalog(archived, TODAY);
  assert.equal(catalog.activeLists.length, 8);
  assert.equal(catalog.filterLists.length, 6);
  assert.equal(catalog.statsLists.length, 7);
  assert.equal(catalog.totalKnown, 104);
  assert.equal(catalog.taskIndex[id]?.listName, "自定义");
  const progress = toggleTask(emptyProgress(), id, TODAY);
  const stats = computeStats(progress, catalog.catalogTasks, TODAY);
  assert.equal(stats.totalCheckins, 1);
  assert.equal(stats.minutes, 15);
  assert.equal(stats.byList["custom"], 1);
});
