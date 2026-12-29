import assert from "node:assert/strict";
import test from "node:test";
import { allTasks, listIndex, taskIndex, taskLists, totalTaskCount } from "@/data";

/** 任务 id 使用领域前缀；fitness 历史上使用 fit 前缀。新增领域时在这里补一行。 */
const ID_PREFIXES: Record<string, string> = {
  study: "study",
  fitness: "fit",
  life: "life",
  focus: "focus",
  create: "create",
  family: "family",
};

test("任务池与 README 宣称的 6 个领域、103 个任务一致", () => {
  assert.equal(taskLists.length, 6);
  assert.equal(totalTaskCount, 103);
  assert.equal(allTasks.length, 103);
  assert.deepEqual(new Set(taskLists.map((list) => list.id)), new Set(Object.keys(ID_PREFIXES)));
});

test("清单与任务 id 全局唯一，且遵循领域前缀约定", () => {
  const listIds = taskLists.map((list) => list.id);
  assert.equal(new Set(listIds).size, listIds.length);

  const taskIds = allTasks.map((task) => task.id);
  assert.equal(new Set(taskIds).size, taskIds.length);

  for (const list of taskLists) {
    const prefix = ID_PREFIXES[list.id];
    assert.ok(prefix, `缺少 ${list.id} 的 id 前缀映射`);
    assert.ok(list.tasks.length > 0, `${list.id} 没有任务`);

    list.tasks.forEach((task, index) => {
      assert.equal(task.id, `${prefix}-${String(index + 1).padStart(2, "0")}`);
    });
  }
});

test("任务与清单字段满足展示和统计所需的基本约束", () => {
  for (const list of taskLists) {
    assert.ok(list.name.trim().length > 0);
    assert.ok(list.short.trim().length > 0);
    assert.ok(list.icon.trim().length > 0);
    assert.ok(list.blurb.trim().length > 0);
    assert.match(list.color, /^#[0-9A-Fa-f]{6}$/);

    for (const task of list.tasks) {
      assert.ok(task.title.trim().length > 0);
      assert.ok(task.hint === undefined || task.hint.trim().length > 0);
      assert.ok(Number.isInteger(task.estMin));
      assert.ok(task.estMin >= 3 && task.estMin <= 25, `${task.id} 的预计耗时超出范围`);
    }
  }
});

test("派生索引与原始清单保持一致", () => {
  for (const list of taskLists) {
    assert.equal(listIndex[list.id], list);
    for (const task of list.tasks) {
      const indexed = taskIndex[task.id];
      assert.ok(indexed);
      assert.equal(indexed.listId, list.id);
      assert.equal(indexed.title, task.title);
    }
  }

  const task = allTasks.find((item) => item.id === "study-01");
  assert.ok(task);
  assert.equal(task.listId, "study");
  assert.equal(task.listName, "学习");
  assert.equal(task.color, "#3B82F6");
});
